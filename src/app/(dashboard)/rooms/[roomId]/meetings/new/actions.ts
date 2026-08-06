'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function uploadMeeting(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const roomId = formData.get('roomId') as string
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const dateStr = formData.get('date') as string
  const transcript = formData.get('transcript') as string

  if (!roomId || !title || !dateStr || !transcript) {
    return { error: 'All fields are required' }
  }

  // 1. Insert Meeting
  const { data: meeting, error: meetingError } = await supabase
    .from('meetings')
    .insert({
      room_id: roomId,
      title: title,
      description: description ? description.trim() : null,
      started_at: new Date(dateStr).toISOString(),
    })
    .select()
    .single()

  if (meetingError) {
    console.error('Error creating meeting:', meetingError)
    return { error: 'Failed to create meeting' }
  }

  const wordCount = transcript.trim().split(/\s+/).length

  // 2. Insert Transcript
  const { error: transcriptError } = await supabase
    .from('meeting_transcripts')
    .insert({
      meeting_id: meeting.id,
      transcript_text: transcript,
      word_count: wordCount,
      processing_status: 'PENDING'
    })

  if (transcriptError) {
    console.error('Error inserting transcript:', transcriptError)
    return { error: 'Failed to save transcript' }
  }

  // Trigger AI processing in the background
  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const cookieStore = await import('next/headers').then(m => m.cookies())
    const cookieHeader = cookieStore.toString()
    
    // We pass cookies so the API route can authorize the user
    fetch(`${siteUrl}/api/ai/process`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Cookie': cookieHeader
      },
      body: JSON.stringify({ meetingId: meeting.id })
    }).catch(err => console.error('Failed to trigger AI API:', err))
  } catch (err) {
    console.error('Failed to prep AI trigger:', err)
  }

  revalidatePath(`/rooms/${roomId}`)
  redirect(`/meetings/${meeting.id}`)
}
