import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { roomId, meetingId } = await request.json()
    if (!roomId) {
      return NextResponse.json({ error: 'Room ID required' }, { status: 400 })
    }

    // 1. Fetch Room Context
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select('name, description, goal, organization_id')
      .eq('id', roomId)
      .single()

    if (roomError || !room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    // 2. Fetch Open Tasks
    const { data: tasks } = await supabase
      .from('tasks')
      .select('title, description, status, priority, participants:participant_id(name)')
      .in('meeting_id', (
        // Subquery: all meetings in this room
        await supabase.from('meetings').select('id').eq('room_id', roomId).then(res => res.data?.map(m => m.id) || [])
      ))
      .neq('status', 'DONE')

    // 3. Fetch Open Risks
    const { data: risks } = await supabase
      .from('risks')
      .select('title, description, severity, status')
      .in('meeting_id', (
        await supabase.from('meetings').select('id').eq('room_id', roomId).then(res => res.data?.map(m => m.id) || [])
      ))
      .eq('status', 'OPEN')

    // 4. Fetch Recent Decisions (from last 3 meetings)
    const { data: meetings } = await supabase
      .from('meetings')
      .select('id, title, started_at, decisions(title, rationale, status)')
      .eq('room_id', roomId)
      .order('started_at', { ascending: false })
      .limit(3)

    // 5. Fetch Participants in Org
    const { data: participants } = await supabase
      .from('participant_profiles')
      .select('name, role, expertise, responsibilities')
      .eq('organization_id', room.organization_id)

    // Construct Context Text
    const contextText = `
Project Name: ${room.name}
Project Goal: ${room.goal || 'None specified'}
Description: ${room.description || 'None specified'}

=== Open Tasks ===
${tasks?.map(t => `- [${t.priority || 'MEDIUM'}] ${t.title || t.description} (Status: ${t.status || 'TODO'})`).join('\n') || 'None'}

=== Open Risks ===
${risks?.map(r => `- [${r.severity || 'MEDIUM'}] ${r.title || r.description}: ${r.description || ''}`).join('\n') || 'None'}

=== Recent Decisions (Last 3 Meetings) ===
${meetings?.map(m => 
  `Meeting: ${m.title} (${m.started_at})\n` + 
  m.decisions.map((d: any) => `  - ${d.title || d.description}: ${d.rationale || ''}`).join('\n')
).join('\n\n') || 'None'}

=== Team / Participants ===
${participants?.map(p => `- ${p.name} (${p.role}): Expertise: ${p.expertise?.join(', ')}, Responsibilities: ${p.responsibilities?.join(', ')}`).join('\n') || 'None'}
    `

    const promptText = `You are an expert AI Chief of Staff preparing a meeting brief for an upcoming project meeting. 
Given the following project context, generate a detailed Preparation Brief.

Context:
${contextText}

Output strictly valid JSON matching this schema:
{
  "executiveSummary": "A concise paragraph summarizing the current state of the project.",
  "suggestedAgenda": ["Topic 1", "Topic 2"],
  "pendingTasks": [{"title": "Task 1", "assignee": "Name or Unassigned"}],
  "missedDeadlines": ["List of tasks that seem overdue or stale"],
  "openRisks": [{"title": "Risk 1", "mitigationIdea": "Idea to mitigate"}],
  "participantUpdates": [{"name": "Participant name", "context": "What they should talk about based on their responsibilities"}]
}`

    // Call Gemini API
    const geminiApiKey = process.env.GEMINI_API_KEY
    if (!geminiApiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is missing in env' }, { status: 500 })
    }

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          response_mime_type: 'application/json'
        }
      })
    })

    const data = await res.json()
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!rawJson) {
      throw new Error('Invalid response from Gemini')
    }

    const briefContent = JSON.parse(rawJson)

    // Ensure we use the service role key to insert the brief bypassing RLS for this system action, 
    // or just insert normally since RLS allows users in the org to insert.
    // Wait, the user is authenticated, so we can just use the user client!
    const { data: brief, error: insertError } = await supabase
      .from('meeting_briefs')
      .insert({
        room_id: roomId,
        meeting_id: meetingId || null,
        generated_for: 'Upcoming Meeting',
        content: briefContent
      })
      .select('id')
      .single()

    if (insertError) {
      throw insertError
    }

    return NextResponse.json({ success: true, briefId: brief.id })

  } catch (error: any) {
    console.error('Error generating brief:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
