import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function DELETE(request: Request, { params }: { params: Promise<{ meetingId: string }> }) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { meetingId } = await params
    if (!meetingId) {
      return NextResponse.json({ error: 'Meeting ID required' }, { status: 400 })
    }

    // Check if meeting exists and get calendar_event_id if any
    const { data: meeting, error: fetchError } = await supabase
      .from('meetings')
      .select('id, calendar_event_id, room_id')
      .eq('id', meetingId)
      .single()

    if (fetchError || !meeting) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
    }

    // Try to delete from Google Calendar if integrated
    if (meeting.calendar_event_id) {
      const { data: room } = await supabase.from('rooms').select('organization_id').eq('id', meeting.room_id).single()
      if (room?.organization_id) {
        const { data: integration } = await supabase
          .from('organization_integrations')
          .select('access_token')
          .eq('organization_id', room.organization_id)
          .eq('provider', 'google')
          .maybeSingle()

        if (integration?.access_token) {
          try {
            await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${meeting.calendar_event_id}`, {
              method: 'DELETE',
              headers: {
                'Authorization': `Bearer ${integration.access_token}`
              }
            })
          } catch (gcalErr) {
            console.error('Error deleting GCal event:', gcalErr)
          }
        }
      }
    }

    // Delete meeting record
    const { error: delError } = await supabase
      .from('meetings')
      .delete()
      .eq('id', meetingId)

    if (delError) throw delError

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting meeting:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
