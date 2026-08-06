import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // Using service role for vector ingestion because this might run async in the background
    // wait, we can just use the user client if they triggered it, but better safe.
    // Actually we are authenticated via standard session if triggered from client, 
    // but if triggered via webhook, no session. Let's rely on standard auth for now.
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { meetingId } = await request.json()

    if (!meetingId) {
      return NextResponse.json({ success: false, error: 'Meeting ID required' }, { status: 400 })
    }

    // 1. Fetch the Transcript and Room ID
    const { data: meeting, error } = await supabase
      .from('meetings')
      .select('*, meeting_transcripts(*)')
      .eq('id', meetingId)
      .single()

    if (error || !meeting) {
      return NextResponse.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    const transcript = Array.isArray(meeting.meeting_transcripts) 
      ? meeting.meeting_transcripts[0] 
      : meeting.meeting_transcripts
    
    if (!transcript || !transcript.transcript_text) {
      return NextResponse.json({ success: false, error: 'Transcript text not found' }, { status: 404 })
    }

    // 2. Chunk the text
    // A simple chunking strategy: split by double newlines (paragraphs), 
    // or simply break every ~500 characters.
    // We'll split by double newlines and combine small chunks.
    const rawChunks = transcript.transcript_text.split(/\n\s*\n/)
    const chunks: string[] = []
    let currentChunk = ''

    for (const paragraph of rawChunks) {
      if (currentChunk.length + paragraph.length > 800) {
        if (currentChunk) chunks.push(currentChunk.trim())
        currentChunk = paragraph
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph
      }
    }
    if (currentChunk) chunks.push(currentChunk.trim())

    const geminiApiKey = process.env.GEMINI_API_KEY
    if (!geminiApiKey) {
      return NextResponse.json({ success: false, error: 'GEMINI_API_KEY is missing' }, { status: 500 })
    }

    // 3. Generate Embeddings for each chunk and save to Supabase
    // We do this sequentially or in batches to avoid rate limits
    const embeddingsToInsert = []

    for (const chunk of chunks) {
      if (!chunk.trim()) continue;

      const embedRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'models/gemini-embedding-2',
          content: { parts: [{ text: chunk }] },
          outputDimensionality: 768
        })
      })

      const embedData = await embedRes.json()
      const embedding = embedData.embedding?.values

      if (embedding) {
        embeddingsToInsert.push({
          meeting_id: meetingId,
          room_id: meeting.room_id,
          content: chunk,
          embedding: embedding
        })
      }
    }

    if (embeddingsToInsert.length > 0) {
      // Because we enabled RLS, and the standard client might not have permissions to bypass,
      // wait, we added a policy "Enable all access for service role", but what about authenticated users?
      // Since it's a server action, let's just insert using the supabase client. 
      // If RLS blocks it, we should use the service role key.
      // Let's instantiate a service role client just for this ingestion to avoid RLS issues.
      const { createClient: createServerClient } = await import('@supabase/supabase-js')
      const supabaseAdmin = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )

      const { error: insertError } = await supabaseAdmin
        .from('meeting_embeddings')
        .insert(embeddingsToInsert)

      if (insertError) {
        console.error('Vector DB Insert Error:', insertError)
        return NextResponse.json({ success: false, error: 'Failed to insert embeddings' }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true, chunksProcessed: embeddingsToInsert.length })

  } catch (error: any) {
    console.error('Error in vectorize route:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
