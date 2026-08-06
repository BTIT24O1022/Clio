import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { roomId, question } = await request.json()

    if (!roomId || !question) {
      return NextResponse.json({ success: false, error: 'Room ID and Question required' }, { status: 400 })
    }

    const geminiApiKey = process.env.GEMINI_API_KEY
    if (!geminiApiKey) {
      return NextResponse.json({ success: false, error: 'GEMINI_API_KEY is missing' }, { status: 500 })
    }

    // 1. Generate Embedding for the User's Question
    const embedRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/gemini-embedding-2',
        content: { parts: [{ text: question }] },
        outputDimensionality: 768
      })
    })

    const embedData = await embedRes.json()
    const queryEmbedding = embedData.embedding?.values

    if (!queryEmbedding) {
      return NextResponse.json({ success: false, error: 'Failed to generate question embedding' }, { status: 500 })
    }

    // 2. Fetch live Tasks, Decisions, and Risks for this room from database
    const { data: roomMeetings } = await supabase.from('meetings').select('id, title').eq('room_id', roomId)
    const meetingIds = roomMeetings?.map(m => m.id) || []
    const meetingMap = new Map(roomMeetings?.map(m => [m.id, m.title]) || [])

    let tasksText = "None"
    let decisionsText = "None"
    let risksText = "None"

    if (meetingIds.length > 0) {
      const { data: dbTasks } = await supabase.from('tasks').select('*').in('meeting_id', meetingIds)
      const { data: dbDecisions } = await supabase.from('decisions').select('*').in('meeting_id', meetingIds)
      const { data: dbRisks } = await supabase.from('risks').select('*').in('meeting_id', meetingIds)

      if (dbTasks && dbTasks.length > 0) {
        tasksText = dbTasks.map(t => `- [Status: ${t.status || 'TODO'}] "${t.title || t.description}" (Priority: ${t.priority || 'MEDIUM'}, Source Meeting: ${meetingMap.get(t.meeting_id) || 'Unknown'})`).join('\n')
      }
      if (dbDecisions && dbDecisions.length > 0) {
        decisionsText = dbDecisions.map(d => `- [Status: ${d.status || 'ACTIVE'}] "${d.title || d.description}" (Rationale: ${d.rationale || 'N/A'}, Source Meeting: ${meetingMap.get(d.meeting_id) || 'Unknown'})`).join('\n')
      }
      if (dbRisks && dbRisks.length > 0) {
        risksText = dbRisks.map(r => `- [Severity: ${r.severity || 'MEDIUM'}] "${r.title || r.description}" (Status: ${r.status || 'OPEN'}, Source Meeting: ${meetingMap.get(r.meeting_id) || 'Unknown'})`).join('\n')
      }
    }

    // 3. Query Supabase for Semantically Similar Transcript Chunks
    const { data: chunks, error: matchError } = await supabase.rpc('match_meeting_embeddings', {
      query_embedding: queryEmbedding,
      match_threshold: 0.4, // require at least 40% similarity
      match_count: 5,       // get top 5 chunks
      p_room_id: roomId
    })

    if (matchError) {
      console.error('Vector match error:', matchError)
    }

    const contextText = (chunks && chunks.length > 0) 
      ? chunks.map((c: any) => c.content).join('\n\n---\n\n')
      : "No matching transcript excerpts found."

    if ((!chunks || chunks.length === 0) && tasksText === "None" && decisionsText === "None" && risksText === "None") {
      return NextResponse.json({ 
        success: true, 
        answer: "I couldn't find anything in the past meeting transcripts, tasks, or decisions that directly answers your question." 
      })
    }

    // 4. Construct LLM Prompt with both retrieved chunks AND live database records
    const prompt = `You are an AI Chief of Staff. You are answering a question from a team member about their project and meetings.
    
Based strictly on the following live project records (tasks, decisions, risks) and excerpts from past meeting transcripts, answer the user's question accurately and helpfully.
If the records or excerpts do not contain the answer, say that you don't know based on the project records. Do not make things up.

=== LIVE DATABASE RECORDS (Updated in Real-Time) ===
TASKS & ACTION ITEMS:
${tasksText}

DECISIONS LOGGED:
${decisionsText}

RISKS & BLOCKERS:
${risksText}

=== PAST MEETING TRANSCRIPT EXCERPTS ===
${contextText}

USER QUESTION: ${question}
`

    // 4. Generate Answer using Gemini 2.5 Flash
    const llmRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    })

    const llmData = await llmRes.json()
    const answer = llmData.candidates?.[0]?.content?.parts?.[0]?.text

    if (!answer) {
      return NextResponse.json({ success: false, error: 'Failed to generate answer' }, { status: 500 })
    }

    return NextResponse.json({ success: true, answer })

  } catch (error: any) {
    console.error('Error in ask route:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
