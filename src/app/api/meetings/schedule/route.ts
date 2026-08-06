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

    const { roomId, title, description, scheduledAt, meetLink, generateBrief } = await request.json()

    if (!roomId || !title || !scheduledAt) {
      return NextResponse.json({ error: 'Room ID, title, and scheduled time are required' }, { status: 400 })
    }

    // Get room details
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select('name, organization_id')
      .eq('id', roomId)
      .single()

    if (roomError || !room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    let calendarEventId = null
    let finalMeetLink = meetLink || null
    let gcalStatus: 'created' | 'not_connected' | 'error' = 'not_connected'
    let gcalError: string | null = null

    // Check for Google Calendar Integration if meetLink wasn't explicitly provided or if we want GCal sync
    if (room.organization_id) {
      const accessToken = await getValidGoogleToken(supabase, room.organization_id)

      if (accessToken) {
        try {
          const startTime = new Date(scheduledAt)
          const endTime = new Date(startTime.getTime() + 60 * 60 * 1000) // 1 hour duration default

          const eventPayload: any = {
            summary: title,
            description: description || `Scheduled Meeting for ${room.name}`,
            start: {
              dateTime: startTime.toISOString(),
              timeZone: 'UTC',
            },
            end: {
              dateTime: endTime.toISOString(),
              timeZone: 'UTC',
            }
          }

          // If no meetLink provided, ask Google to create a Hangouts Meet link
          if (!finalMeetLink) {
            eventPayload.conferenceData = {
              createRequest: {
                requestId: `meet-${roomId}-${Date.now()}`,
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
            gcalStatus = 'created'
            if (!finalMeetLink && gcalData.hangoutLink) {
              finalMeetLink = gcalData.hangoutLink
            }
          } else {
            gcalStatus = 'error'
            gcalError = gcalData.error?.message || JSON.stringify(gcalData)
            console.error('Failed to create GCal event:', gcalData)
          }
        } catch (gcalErr: any) {
          gcalStatus = 'error'
          gcalError = gcalErr.message
          console.error('Error talking to Google Calendar API:', gcalErr)
        }
      }
    }

    // Insert into meetings table
    const { data: meeting, error: meetingError } = await supabase
      .from('meetings')
      .insert({
        room_id: roomId,
        title,
        description: description || null,
        scheduled_at: new Date(scheduledAt).toISOString(),
        status: 'SCHEDULED',
        calendar_event_id: calendarEventId,
        meet_link: finalMeetLink
      })
      .select('*')
      .single()

    if (meetingError) {
      throw meetingError
    }

    // Optionally trigger brief generation for this scheduled meeting!
    let briefId = null
    if (generateBrief) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      try {
        const briefRes = await fetch(`${appUrl}/api/ai/prepare-brief`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // Pass cookie headers so user auth works in prepare-brief
            'Cookie': request.headers.get('cookie') || ''
          },
          body: JSON.stringify({ roomId, meetingId: meeting.id })
        })
        const briefData = await briefRes.json()
        if (briefData.success && briefData.briefId) {
          briefId = briefData.briefId
          // Link the brief to this meeting specifically
          await supabase
            .from('meeting_briefs')
            .update({ meeting_id: meeting.id })
            .eq('id', briefId)
        }
      } catch (err) {
        console.error('Error auto-generating brief for scheduled meeting:', err)
      }
    }

    return NextResponse.json({ success: true, meeting, briefId, gcalStatus, gcalError })
  } catch (error: any) {
    console.error('Error scheduling meeting:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
