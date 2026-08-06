import { createClient as createAdminClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createBaasClient } from '@meeting-baas/sdk'
import { updateGCalEventDescription } from '@/lib/google'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ meetingId: string }> }
) {
  try {
    const { meetingId } = await params

    // Use admin client for system actions (bot dispatch, updating RLS tables if needed)
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // 1. Fetch meeting and room details
    const { data: meeting, error: meetingErr } = await supabaseAdmin
      .from('meetings')
      .select('*, rooms(organization_id, name)')
      .eq('id', meetingId)
      .single()

    if (meetingErr || !meeting) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
    }

    // 2. Mark meeting as ACTIVE immediately
    const now = new Date().toISOString()
    await supabaseAdmin
      .from('meetings')
      .update({ status: 'ACTIVE', started_at: meeting.started_at || now })
      .eq('id', meetingId)

    // 3. Fetch latest AI preparation brief for this meeting or room
    const { data: brief } = await supabaseAdmin
      .from('meeting_briefs')
      .select('content')
      .or(`meeting_id.eq.${meeting.id},room_id.eq.${meeting.room_id}`)
      .order('generated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    let briefSummary = 'General project sync'
    let enterMessage = undefined
    if (brief?.content) {
      const agenda = brief.content.suggestedAgenda?.join(' | ') || 'General project sync'
      const summary = brief.content.executiveSummary || ''
      briefSummary = `Executive Summary:\n${summary}\n\nSuggested Agenda:\n- ` + (brief.content.suggestedAgenda?.join('\n- ') || 'General discussions')
      enterMessage = `🤖 MeetHack Chief of Staff joined! Today's Agenda: ${agenda}. Summary of where we left off: ${summary}`.slice(0, 480)
    }

    // 4. Dispatch bot when meeting is started
    let botId = meeting.bot_id
    let botError = null
    if (meeting.meet_link) {
      const apiKey = process.env.MEETING_BAAS_API_KEY
      if (apiKey) {
        try {
          const baasClient = createBaasClient({
            api_key: apiKey,
            api_version: 'v2'
          })

          const botName = process.env.BOT_NAME || 'MeetHack Assistant'
          console.log(`[Instant Dispatch] Triggering bot for meeting ${meeting.id} to ${meeting.meet_link}`)

          const botResult = await baasClient.createBot({
            bot_name: botName,
            meeting_url: meeting.meet_link,
            entry_message: enterMessage,
            speech_to_text: { provider: "Gladia" }
          } as any)

          const botSuccess = botResult.success
          const botData = (botResult as any).data || (botResult as any).details || botResult
          const newBotId = botData?.bot_id || (botResult as any).bot_id

          if (botSuccess && newBotId) {
            botId = newBotId
            await supabaseAdmin
              .from('meetings')
              .update({ bot_id: botId })
              .eq('id', meeting.id)
            console.log(`[Instant Dispatch] Successfully dispatched bot ${botId}`)
          } else {
            botError = (botResult as any).error || (botResult as any).message || JSON.stringify(botResult)
            console.error('[Instant Dispatch] Failed to create bot:', botError)
          }
        } catch (botErr: any) {
          botError = botErr.message || String(botErr)
          console.error('[Instant Dispatch] Error calling MeetingBaaS SDK:', botErr)
        }
      } else {
        botError = 'MEETING_BAAS_API_KEY is not set in environment variables.'
        console.warn('[Instant Dispatch] MEETING_BAAS_API_KEY not configured.')
      }
    }

    // 5. Update Google Calendar event description with AI Preparation Brief and live status!
    if (meeting.calendar_event_id && meeting.rooms?.organization_id) {
      try {
        const liveDescription = `🟢 MEETING IS NOW LIVE!\n\nAI Chief of Staff Assistant has joined to record, transcribe, and extract decisions.\n\n=================================\nAI PREPARATION BRIEF\n=================================\n${briefSummary}\n\nJoin Link: ${meeting.meet_link}`
        
        await updateGCalEventDescription(
          supabaseAdmin,
          meeting.rooms.organization_id,
          meeting.calendar_event_id,
          liveDescription
        )
        console.log(`[Instant Dispatch] Updated Google Calendar event ${meeting.calendar_event_id} with live brief.`)
      } catch (gcalErr) {
        console.error('[Instant Dispatch] Failed to update GCal event description:', gcalErr)
      }
    }

    return NextResponse.json({ success: true, botId, botError, status: 'ACTIVE' })
  } catch (error: any) {
    console.error('Error starting meeting:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
