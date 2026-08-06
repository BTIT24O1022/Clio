import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createBaasClient } from '@meeting-baas/sdk'

export async function GET(request: Request) {
  try {
    // Optional: secure this route using a Cron Secret
    const authHeader = request.headers.get('authorization')
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const now = new Date()
    const inFiveMinutes = new Date(now.getTime() + 5 * 60000)

    // Find scheduled meetings happening in the next 5 minutes that have a link and no bot dispatched yet
    const { data: upcomingMeetings, error } = await supabaseAdmin
      .from('meetings')
      .select('*')
      .eq('status', 'SCHEDULED')
      .not('meet_link', 'is', null)
      .is('bot_id', null)
      .lte('scheduled_at', inFiveMinutes.toISOString())
      .gte('scheduled_at', new Date(now.getTime() - 15 * 60000).toISOString()) // also catch meetings that started up to 15 mins ago

    if (error) {
      console.error('Failed to fetch upcoming meetings:', error)
      return NextResponse.json({ success: false, error: 'DB Error' }, { status: 500 })
    }

    if (!upcomingMeetings || upcomingMeetings.length === 0) {
      return NextResponse.json({ success: true, message: 'No bots to dispatch at this time.' })
    }

    const apiKey = process.env.MEETING_BAAS_API_KEY
    if (!apiKey) {
      console.error('Missing MEETING_BAAS_API_KEY')
      return NextResponse.json({ success: false, error: 'Configuration Error' }, { status: 500 })
    }

    const baasClient = createBaasClient({
      api_key: apiKey,
      api_version: 'v2'
    })

    const results = []

    for (const meeting of upcomingMeetings) {
      try {
        console.log(`Dispatching bot for meeting ${meeting.id} to ${meeting.meet_link}`)
        const botName = process.env.BOT_NAME || 'MeetHack Assistant'
        
        // Fetch customized/latest brief for this meeting or room
        const { data: brief } = await supabaseAdmin
          .from('meeting_briefs')
          .select('content')
          .or(`meeting_id.eq.${meeting.id},room_id.eq.${meeting.room_id}`)
          .order('generated_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        let enterMessage = undefined
        if (brief?.content) {
          const agenda = brief.content.suggestedAgenda?.join(' | ') || 'General project sync'
          const summary = brief.content.executiveSummary || ''
          enterMessage = `🤖 MeetHack Assistant joined! Today's Agenda: ${agenda}. Summary of where we left off: ${summary}`.slice(0, 480)
          console.log(`Sending enter_message: ${enterMessage}`)
        }

        const botResult = await baasClient.createBot({
          bot_name: botName,
          meeting_url: meeting.meet_link,
          entry_message: enterMessage,
          speech_to_text: { provider: "Gladia" }
        } as any)

        const botSuccess = botResult.success
        const botDetails = (botResult as any).details as { bot_id?: string } | null
        const baasErr = (botResult as any).error || (botResult as any).message || 'Unknown error'

        if (botSuccess && botDetails?.bot_id) {
          // Save bot_id to our db
          await supabaseAdmin
            .from('meetings')
            .update({ bot_id: botDetails.bot_id })
            .eq('id', meeting.id)
            
          results.push({ meeting_id: meeting.id, bot_id: botDetails.bot_id, success: true })
        } else {
          console.error(`Failed to dispatch bot for meeting ${meeting.id}:`, baasErr)
          results.push({ meeting_id: meeting.id, error: baasErr, success: false })
        }
      } catch (err: any) {
        console.error(`Error processing meeting ${meeting.id}:`, err)
        results.push({ meeting_id: meeting.id, error: err.message, success: false })
      }
    }

    return NextResponse.json({ success: true, dispatched: results })
  } catch (error: any) {
    console.error('Cron job error:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
