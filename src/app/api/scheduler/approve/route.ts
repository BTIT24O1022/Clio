import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { getValidGoogleToken } from '@/lib/google'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { jobId, action } = await request.json()
    if (!jobId || !['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    // Update the job
    const status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED'
    const { data: job, error: jobError } = await supabase
      .from('scheduler_jobs')
      .update({ leader_status: status })
      .eq('id', jobId)
      .select('*')
      .single()

    if (jobError) throw jobError

    // If approved, create the actual meeting record and optionally sync to Google Calendar
    if (status === 'APPROVED') {
      const { data: room } = await supabase.from('rooms').select('name, organization_id').eq('id', job.room_id).single()
      
      let calendarEventId = null
      let meetLink = null

      // Check for Google Integration
      if (room?.organization_id) {
        const accessToken = await getValidGoogleToken(supabase, room.organization_id)

        if (accessToken) {
          try {
            const proposedTime = new Date(job.proposed_time)
            const endTime = new Date(proposedTime.getTime() + 60 * 60 * 1000) // 1 hour later

            const eventPayload = {
              summary: `Scheduled Meeting for ${room.name || 'Project'}`,
              description: 'This follow-up meeting was automatically scheduled by your AI Meeting Memory Agent.',
              start: {
                dateTime: proposedTime.toISOString(),
                timeZone: 'UTC',
              },
              end: {
                dateTime: endTime.toISOString(),
                timeZone: 'UTC',
              },
              conferenceData: {
                createRequest: {
                  requestId: `meet-${jobId}-${Date.now()}`,
                  conferenceSolutionKey: {
                    type: "hangoutsMeet"
                  }
                }
              }
            }

            const gcalRes = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(eventPayload)
            })

            const gcalData = await gcalRes.json()
            if (gcalRes.ok && gcalData.id) {
              calendarEventId = gcalData.id
              meetLink = gcalData.hangoutLink || null
            } else {
              console.error('Failed to create GCal event:', gcalData)
            }
          } catch (gcalError) {
            console.error('Error talking to Google Calendar API:', gcalError)
          }
        }
      }

      await supabase.from('meetings').insert({
        room_id: job.room_id,
        title: `Scheduled Meeting for ${room?.name || 'Project'}`,
        description: 'Follow-up meeting automatically scheduled by your AI Meeting Memory Agent.',
        scheduled_at: job.proposed_time,
        status: 'SCHEDULED',
        calendar_event_id: calendarEventId,
        meet_link: meetLink
      })
      
      // Update notifications to read
      await supabase.from('notifications').update({ status: 'READ' }).eq('payload->>job_id', jobId)
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error handling approval:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
