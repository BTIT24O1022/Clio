import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { roomId } = await request.json()
    if (!roomId) {
      return NextResponse.json({ error: 'Room ID required' }, { status: 400 })
    }

    // Propose a time 7 days from now at 10:00 AM
    const proposedTime = new Date()
    proposedTime.setDate(proposedTime.getDate() + 7)
    proposedTime.setHours(10, 0, 0, 0)

    // Insert scheduler job
    const { data: job, error: jobError } = await supabase
      .from('scheduler_jobs')
      .insert({
        room_id: roomId,
        proposed_time: proposedTime.toISOString(),
        leader_status: 'WAITING'
      })
      .select('id')
      .single()

    if (jobError) throw jobError

    // Fetch organization id
    const { data: room } = await supabase.from('rooms').select('organization_id, name').eq('id', roomId).single()
    if (room) {
      // Find all members in the organization to notify
      const { data: members } = await supabase.from('memberships').select('user_id').eq('organization_id', room.organization_id)
      if (members) {
        const notifications = members.map(m => ({
          organization_id: room.organization_id,
          recipient_id: m.user_id,
          type: 'MEETING_PROPOSED',
          payload: {
            room_name: room.name,
            room_id: roomId,
            proposed_time: proposedTime.toISOString(),
            job_id: job.id
          }
        }))
        await supabase.from('notifications').insert(notifications)
      }
    }

    return NextResponse.json({ success: true, jobId: job.id })
  } catch (error: any) {
    console.error('Error proposing meeting:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
