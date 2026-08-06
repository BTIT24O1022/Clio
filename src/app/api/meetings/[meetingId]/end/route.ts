import { createClient as createAdminClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { updateGCalEventDescription } from '@/lib/google'
import { createBaasClient } from '@meeting-baas/sdk'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ meetingId: string }> }
) {
  try {
    const { meetingId } = await params
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // 1. Fetch meeting details
    const { data: meeting, error: meetingErr } = await supabaseAdmin
      .from('meetings')
      .select('*, rooms(organization_id)')
      .eq('id', meetingId)
      .single()

    if (meetingErr || !meeting) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
    }

    // 2. Mark meeting as COMPLETED
    const now = new Date().toISOString()
    await supabaseAdmin
      .from('meetings')
      .update({ status: 'COMPLETED', ended_at: now })
      .eq('id', meetingId)

    // 3. Update Google Calendar event description if applicable
    if (meeting.calendar_event_id && meeting.rooms?.organization_id) {
      try {
        const completedDesc = `✅ MEETING COMPLETED (${new Date().toLocaleDateString()})\n\nThe AI Chief of Staff has finished recording. Transcript and AI decision logs are now available in your MeetHack workspace.\n\nWorkspace Link: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/rooms/${meeting.room_id}`
        await updateGCalEventDescription(
          supabaseAdmin,
          meeting.rooms.organization_id,
          meeting.calendar_event_id,
          completedDesc
        )
      } catch (gcalErr) {
        console.error('[End Meeting] Failed to update GCal description:', gcalErr)
      }
    }

    // 4. Force Bot to Leave Meeting
    if (meeting.bot_id) {
      const apiKey = process.env.MEETING_BAAS_API_KEY
      if (apiKey) {
        try {
          const baasClient = createBaasClient({
            api_key: apiKey,
            api_version: 'v2'
          })
          
          await baasClient.leaveBot({ bot_id: meeting.bot_id })
          console.log(`[End Meeting] Commanded bot ${meeting.bot_id} to leave the meeting.`)
        } catch (err) {
          console.error('[End Meeting] Failed to command bot to leave:', err)
        }
      }
    }

    // Note: We no longer manually trigger /sync-transcript or /api/ai/process here.
    // MeetingBaaS needs a few seconds to process the video after the bot leaves.
    // The webhook route will automatically catch the transcript and forward it to n8n!

    return NextResponse.json({ success: true, status: 'COMPLETED' })
  } catch (error: any) {
    console.error('Error ending meeting:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
