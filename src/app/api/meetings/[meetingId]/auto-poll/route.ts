import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ meetingId: string }> }
) {
  try {
    const supabase = await createClient()
    const { meetingId } = await params
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 1. Get Meeting & Organization Info
    const { data: meeting, error: meetingError } = await supabase
      .from('meetings')
      .select('*, rooms(organization_id)')
      .eq('id', meetingId)
      .single()

    if (meetingError || !meeting || !meeting.rooms?.organization_id) {
      return NextResponse.json({ error: 'Meeting or Organization not found' }, { status: 404 })
    }

    // If already completed or processing, we don't need to poll
    const { data: existingTranscript } = await supabase
      .from('meeting_transcripts')
      .select('id')
      .eq('meeting_id', meetingId)
      .single()

    if (existingTranscript) {
      return NextResponse.json({ status: 'completed' })
    }

    const orgId = meeting.rooms.organization_id

    // 2. Get Google Integration Token
    const { data: integration, error: integrationError } = await supabase
      .from('organization_integrations')
      .select('access_token')
      .eq('organization_id', orgId)
      .eq('provider', 'google')
      .single()

    if (integrationError || !integration?.access_token) {
      return NextResponse.json({ error: 'Google integration missing.' }, { status: 400 })
    }

    // 3. Search Google Drive
    const query = encodeURIComponent("name contains 'Transcript' and mimeType='application/vnd.google-apps.document'")
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&orderBy=createdTime desc&pageSize=1&fields=files(id,name,createdTime)`

    const searchRes = await fetch(searchUrl, {
      headers: { 'Authorization': `Bearer ${integration.access_token}` }
    })

    const searchData = await searchRes.json()

    if (!searchRes.ok || !searchData.files || searchData.files.length === 0) {
      // Not an error during auto-poll, just means it's not ready yet
      return NextResponse.json({ status: 'pending' })
    }

    const file = searchData.files[0]
    
    // Make sure the transcript was created AFTER the meeting started!
    // Otherwise we might grab a previous meeting's transcript if they re-use the same name.
    const fileTime = new Date(file.createdTime).getTime()
    const meetingStartTime = new Date(meeting.started_at).getTime()

    if (fileTime < meetingStartTime) {
      // The newest transcript is older than the meeting start time, so the current one isn't ready
      return NextResponse.json({ status: 'pending' })
    }

    // 4. Download Transcript
    const exportUrl = `https://www.googleapis.com/drive/v3/files/${file.id}/export?mimeType=text/plain`
    const exportRes = await fetch(exportUrl, {
      headers: { 'Authorization': `Bearer ${integration.access_token}` }
    })

    if (!exportRes.ok) {
      return NextResponse.json({ status: 'pending', error: 'Failed to download transcript' })
    }

    const transcriptText = await exportRes.text()
    const wordCount = transcriptText.trim().split(/\s+/).length

    // 5. Save to database
    const { error: insertError } = await supabase
      .from('meeting_transcripts')
      .insert({
        meeting_id: meetingId,
        transcript_text: transcriptText,
        word_count: wordCount,
        processing_status: 'PENDING'
      })

    if (insertError) {
      return NextResponse.json({ status: 'error', error: 'Failed to save transcript' }, { status: 500 })
    }

    // 6. Change meeting status to COMPLETED since we have the transcript
    await supabase.from('meetings').update({ status: 'COMPLETED' }).eq('id', meetingId)

    // Note: AI processing will be triggered by the client once it receives 'completed',
    // or we could trigger it here. Let's let the client trigger it to reuse logic, OR we can trigger it here safely.
    // Triggering here is safer in case client closes tab right after.
    const siteUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const cookieStore = await import('next/headers').then(m => m.cookies())
    const cookieHeader = cookieStore.toString()
    
    fetch(`${siteUrl}/api/ai/process`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Cookie': cookieHeader
      },
      body: JSON.stringify({ meetingId: meetingId })
    }).catch(console.error)

    return NextResponse.json({ status: 'completed' })

  } catch (error: any) {
    console.error('Error auto-polling transcript:', error)
    return NextResponse.json({ status: 'error', error: error.message }, { status: 500 })
  }
}
