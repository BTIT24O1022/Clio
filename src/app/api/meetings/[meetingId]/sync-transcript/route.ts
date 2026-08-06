import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { getValidGoogleToken } from '@/lib/google'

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

    // 1. Get Meeting & Room & Organization Info
    const { data: meeting, error: meetingError } = await supabase
      .from('meetings')
      .select('*, rooms(organization_id)')
      .eq('id', meetingId)
      .single()

    if (meetingError || !meeting || !meeting.rooms?.organization_id) {
      return NextResponse.json({ error: 'Meeting or Organization not found' }, { status: 404 })
    }

    const orgId = meeting.rooms.organization_id

    // 2. Get Google Integration Token
    const accessToken = await getValidGoogleToken(supabase, orgId)

    if (!accessToken) {
      return NextResponse.json({ error: 'Google integration not found or token missing/expired. Please reconnect Google in Settings.' }, { status: 400 })
    }

    // 3. Search Google Drive for the latest transcript
    const query = encodeURIComponent("name contains 'Transcript' and mimeType='application/vnd.google-apps.document'")
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&orderBy=createdTime desc&pageSize=1&fields=files(id,name,createdTime)`

    const searchRes = await fetch(searchUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    })

    const searchData = await searchRes.json()
    console.log("Drive Search Data:", searchData)

    if (!searchRes.ok || !searchData.files || searchData.files.length === 0) {
      return NextResponse.json({ 
        error: `No recent Google Meet transcripts found in your Google Drive. Debug: ${JSON.stringify(searchData)}` 
      }, { status: 404 })
    }

    const fileId = searchData.files[0].id

    // 4. Download the Google Doc as plain text
    const exportUrl = `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=text/plain`
    const exportRes = await fetch(exportUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    })

    if (!exportRes.ok) {
      return NextResponse.json({ error: 'Failed to download transcript from Google Drive' }, { status: 500 })
    }

    const transcriptText = await exportRes.text()

    // 5. Save to database
    const wordCount = transcriptText.trim().split(/\s+/).length

    const { error: insertError } = await supabase
      .from('meeting_transcripts')
      .insert({
        meeting_id: meetingId,
        transcript_text: transcriptText,
        word_count: wordCount,
        processing_status: 'PENDING'
      })

    if (insertError) {
      return NextResponse.json({ error: 'Failed to save transcript to database' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Transcript synchronized successfully' })

  } catch (error: any) {
    console.error('Error syncing transcript:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
