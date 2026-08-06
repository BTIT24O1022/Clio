import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const eventType = payload.event || payload.type || 'UNKNOWN'

    console.log(`\n🔔 Webhook Received! Event Type: ${eventType}`)

    const isCompletedEvent = 
      eventType === 'meeting.completed' || 
      eventType === 'bot.completed' || 
      eventType === 'bot.status_change' || 
      eventType === 'bot.left_call' || 
      eventType === 'call_ended' ||
      payload.status === 'completed' || 
      payload.status === 'left_call'

    if (isCompletedEvent) {
      const botId = payload.bot_id || payload.data?.bot_id || payload.bot?.id
      const meetingUrl = payload.meeting_url || payload.data?.meeting_url || payload.bot?.meeting_url

      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )

      // Find the meeting associated with this bot or meet link
      let meeting: any = null
      if (botId) {
        const { data } = await supabaseAdmin
          .from('meetings')
          .select('id, room_id')
          .eq('bot_id', botId)
          .maybeSingle()
        meeting = data
      }

      if (!meeting && meetingUrl) {
        const { data } = await supabaseAdmin
          .from('meetings')
          .select('id, room_id')
          .eq('meet_link', meetingUrl)
          .in('status', ['ACTIVE', 'SCHEDULED'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
        meeting = data
      }

      if (!meeting) {
        console.error(`Could not find meeting for bot_id ${botId} or url ${meetingUrl}`)
        return NextResponse.json({ success: false, error: 'Meeting not found' }, { status: 404 })
      }

      console.log(`Found meeting ${meeting.id}. Processing completion and transcript...`)

      // Parse Transcript
      const transcriptData = payload.data || payload
      let formattedText = ''
      const transcriptArray = transcriptData.transcripts || transcriptData.transcript || transcriptData.utterances

      if (transcriptArray && Array.isArray(transcriptArray) && transcriptArray.length > 0) {
         formattedText = transcriptArray.map((u: any) => `Speaker ${u.speaker || 'Unknown'}: ${u.text || u.words}`).join('\n')
         if (!formattedText.trim()) formattedText = "No speech detected in audio."
      } else {
         formattedText = "No speech detected in audio. The transcript is empty."
      }

      // Save to meeting_transcripts
      const { data: existingTranscript } = await supabaseAdmin
        .from('meeting_transcripts')
        .select('id')
        .eq('meeting_id', meeting.id)
        .maybeSingle()

      if (!existingTranscript) {
        await supabaseAdmin.from('meeting_transcripts').insert({
          meeting_id: meeting.id,
          raw_text: formattedText,
          processing_status: 'PENDING',
          metadata: { bot_id: botId, meetingbaas_event: eventType }
        })
      } else {
        await supabaseAdmin.from('meeting_transcripts').update({
          raw_text: formattedText,
          processing_status: 'PENDING',
          metadata: { bot_id: botId, meetingbaas_event: eventType }
        }).eq('id', existingTranscript.id)
      }

      // Update meeting status
      await supabaseAdmin.from('meetings').update({ status: 'COMPLETED' }).eq('id', meeting.id)

      // Automatically trigger AI processing via n8n in the background!
      const n8nWebhookUrl = 'http://localhost:5678/webhook/transcript-processing'
      console.log(`Triggering n8n AI processing at ${n8nWebhookUrl}`)
      
      // Fire and forget to n8n
      fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          meetingId: meeting.id,
          roomId: meeting.room_id,
          transcript: formattedText,
          geminiApiKey: process.env.GEMINI_API_KEY
        })
      }).catch(err => console.error('Failed to trigger n8n process:', err))

      console.log('✅ Successfully processed MeetingBaaS webhook!')
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Webhook processing error:', err)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
