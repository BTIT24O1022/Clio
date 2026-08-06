import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { meetingId } = body

    if (!meetingId) {
      return NextResponse.json({ success: false, error: 'Meeting ID required' }, { status: 400 })
    }

    // Fetch the transcript to process
    const { data: meeting, error } = await supabase
      .from('meetings')
      .select('*, meeting_transcripts(*), rooms(id, organization_id, ai_instruction)')
      .eq('id', meetingId)
      .single()

    if (error || !meeting) {
      return NextResponse.json({ success: false, error: 'Meeting not found' }, { status: 404 })
    }

    const transcript = Array.isArray(meeting.meeting_transcripts) 
      ? meeting.meeting_transcripts[0] 
      : meeting.meeting_transcripts
    
    if (!transcript) {
      return NextResponse.json({ success: false, error: 'Transcript not found' }, { status: 404 })
    }

    // Prepare payload for n8n
    const n8nPayload = {
      meetingId: meeting.id,
      roomId: meeting.room_id,
      title: meeting.title,
      transcript: transcript.transcript_text,
      aiInstruction: Array.isArray(meeting.rooms) ? meeting.rooms[0]?.ai_instruction : meeting.rooms?.ai_instruction,
      // Pass the Gemini API key from the environment securely to n8n
      geminiApiKey: process.env.GEMINI_API_KEY
    }

    // Await the n8n webhook so Next.js doesn't kill the fetch when the route returns
    // Use 127.0.0.1 to avoid Node.js IPv6 resolution issues with docker ports
    try {
      const response = await fetch('http://127.0.0.1:5678/webhook/transcript-processing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(n8nPayload)
      })
      if (!response.ok) {
        console.error('n8n returned error:', response.status, await response.text())
      }
    } catch (err) {
      console.error('Failed to trigger n8n webhook:', err)
    }

    // Trigger vectorization in parallel
    try {
      const siteUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      const cookieStore = await import('next/headers').then(m => m.cookies())
      const cookieHeader = cookieStore.getAll().map(c => `${c.name}=${c.value}`).join('; ')
      
      fetch(`${siteUrl}/api/ai/vectorize`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Cookie': cookieHeader
        },
        body: JSON.stringify({ meetingId: meeting.id })
      }).then(async r => {
        if (!r.ok) console.error('Vectorize failed:', r.status, await r.text())
      }).catch(err => console.error('Failed to trigger vectorize:', err))
    } catch (err) {
      console.error('Failed to prep vectorize trigger:', err)
    }

    // Direct Gemini AI Extraction (Summary, Tasks, Decisions, Risks) in parallel
    if (process.env.GEMINI_API_KEY && transcript?.transcript_text) {
      const geminiApiKey = process.env.GEMINI_API_KEY
      const prompt = `Analyze the following meeting transcript and extract key structured information.
Meeting Title: ${meeting.title}
Transcript:
${transcript.transcript_text.slice(0, 30000)}

Return ONLY a valid JSON object with exact structure:
{
  "summary": "2-3 sentence executive summary of what was discussed, decided, and next steps.",
  "tasks": [
    { "title": "short actionable task title", "description": "context or details", "status": "TODO", "priority": "HIGH" | "MEDIUM" | "LOW", "assignee": "Name or null" }
  ],
  "decisions": [
    { "title": "short decision statement", "description": "what was agreed upon", "rationale": "why this decision was made", "status": "ACTIVE" }
  ],
  "risks": [
    { "title": "short risk title", "description": "what could go wrong or blocker", "severity": "HIGH" | "MEDIUM" | "LOW", "status": "OPEN" }
  ],
  "participants": [
    { "name": "Exact speaker name or full name", "role": "Host | Speaker | Contributor | Participant", "expertise": ["array of skills or topics they showed knowledge in"], "responsibilities": ["array of project areas or tasks they are responsible for"] }
  ]
}`

      fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }).then(async aiRes => {
        if (!aiRes.ok) {
          aiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" }
            })
          })
        }
        const aiData = await aiRes.json()
        const textResponse = aiData.candidates?.[0]?.content?.parts?.[0]?.text
        if (textResponse) {
          const parsed = JSON.parse(textResponse)
          const { createClient: createServerClient } = await import('@supabase/supabase-js')
          const supabaseAdmin = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
          )

          if (parsed.tasks && parsed.tasks.length > 0) {
            await supabaseAdmin.from('tasks').insert(parsed.tasks.map((t: any) => ({
              meeting_id: meeting.id,
              title: t.title,
              description: t.description,
              status: t.status || 'TODO',
              priority: t.priority || 'MEDIUM',
              assignee: t.assignee || null,
              created_by_ai: true
            })))
          }
          if (parsed.decisions && parsed.decisions.length > 0) {
            await supabaseAdmin.from('decisions').insert(parsed.decisions.map((d: any) => ({
              meeting_id: meeting.id,
              title: d.title,
              description: d.description,
              rationale: d.rationale,
              status: d.status || 'ACTIVE'
            })))
          }
          if (parsed.risks && parsed.risks.length > 0) {
            await supabaseAdmin.from('risks').insert(parsed.risks.map((r: any) => ({
              meeting_id: meeting.id,
              title: r.title,
              description: r.description,
              severity: r.severity || 'MEDIUM',
              status: r.status || 'OPEN'
            })))
          }
          const organizationId = Array.isArray(meeting.rooms) ? meeting.rooms[0]?.organization_id : meeting.rooms?.organization_id
          if (parsed.participants && parsed.participants.length > 0 && organizationId) {
            for (const p of parsed.participants) {
              if (!p.name) continue

              const { data: existingProfile } = await supabaseAdmin
                .from('participant_profiles')
                .select('id, expertise, responsibilities')
                .eq('organization_id', organizationId)
                .ilike('name', p.name)
                .maybeSingle()

              let participantId = existingProfile?.id

              if (!participantId) {
                const { data: newProfile, error: err } = await supabaseAdmin
                  .from('participant_profiles')
                  .insert({
                    organization_id: organizationId,
                    name: p.name,
                    expertise: p.expertise || [],
                    responsibilities: p.responsibilities || [],
                    last_seen: new Date().toISOString()
                  })
                  .select('id')
                  .single()
                
                if (!err && newProfile) participantId = newProfile.id
              } else {
                const mergedExpertise = Array.from(new Set([...(existingProfile?.expertise || []), ...(p.expertise || [])]))
                const mergedResponsibilities = Array.from(new Set([...(existingProfile?.responsibilities || []), ...(p.responsibilities || [])]))

                await supabaseAdmin
                  .from('participant_profiles')
                  .update({
                    expertise: mergedExpertise,
                    responsibilities: mergedResponsibilities,
                    last_seen: new Date().toISOString()
                  })
                  .eq('id', participantId)
              }

              if (participantId) {
                await supabaseAdmin
                  .from('meeting_participants')
                  .upsert({
                    meeting_id: meeting.id,
                    participant_id: participantId,
                    role: p.role || 'Participant'
                  }, { onConflict: 'meeting_id,participant_id' })
              }
            }
          }

          await supabaseAdmin.from('meeting_transcripts').update({
            processing_status: 'COMPLETED',
            metadata: { ...(transcript.metadata || {}), summary: parsed.summary }
          }).eq('meeting_id', meeting.id)
        }
      }).catch(aiErr => console.error('Direct Gemini extraction failed:', aiErr))
    }

    return NextResponse.json({ success: true, message: 'Processing started asynchronously' })
  } catch (error: any) {
    console.error('Error starting AI process:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
