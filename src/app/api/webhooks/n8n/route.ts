import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { meetingId, roomId, tasks, decisions, risks, participants } = body

    if (!meetingId || !roomId) {
      return NextResponse.json({ success: false, error: 'Meeting ID and Room ID required' }, { status: 400 })
    }

    // Since this is a webhook called by n8n (no active user session), we must use the Service Role key 
    // to bypass RLS and insert the extracted knowledge.
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Insert Tasks
    if (tasks && tasks.length > 0) {
      const taskInserts = tasks.map((t: any) => ({
        meeting_id: meetingId,
        title: t.title,
        description: t.description,
        status: t.status || 'TODO',
        priority: t.priority || 'MEDIUM',
        created_by_ai: true
      }))
      const { error: tasksErr } = await supabaseAdmin.from('tasks').insert(taskInserts)
      if (tasksErr) console.error('Tasks Insert Error:', tasksErr)
    }

    // Insert Decisions
    if (decisions && decisions.length > 0) {
      const decisionInserts = decisions.map((d: any) => ({
        meeting_id: meetingId,
        title: d.title,
        description: d.description,
        rationale: d.rationale,
        status: d.status || 'ACTIVE'
      }))
      const { error: decErr } = await supabaseAdmin.from('decisions').insert(decisionInserts)
      if (decErr) console.error('Decisions Insert Error:', decErr)
    }

    // Insert Risks
    if (risks && risks.length > 0) {
      const riskInserts = risks.map((r: any) => ({
        meeting_id: meetingId,
        title: r.title,
        description: r.description,
        severity: r.severity || 'MEDIUM',
        status: r.status || 'OPEN'
      }))
      const { error: riskErr } = await supabaseAdmin.from('risks').insert(riskInserts)
      if (riskErr) console.error('Risks Insert Error:', riskErr)
    }

    // Fetch organization_id from the room
    const { data: roomData } = await supabaseAdmin
      .from('rooms')
      .select('organization_id')
      .eq('id', roomId)
      .single()
    const organizationId = roomData?.organization_id

    // Insert/Update Participants
    if (participants && participants.length > 0 && organizationId) {
      for (const p of participants) {
        if (!p.name) continue

        // Manual upsert logic based on name deduplication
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
          
          if (err) console.error('Participant Insert Error:', err)
          participantId = newProfile?.id
        } else {
          // Merge arrays and deduplicate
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

        // Link participant to this meeting
        if (participantId) {
          await supabaseAdmin
            .from('meeting_participants')
            .upsert({
              meeting_id: meetingId,
              participant_id: participantId,
              role: p.role || 'Participant'
            }, { onConflict: 'meeting_id, participant_id' })
        }
      }
    }

    // Mark transcript as completed
    await supabaseAdmin
      .from('meeting_transcripts')
      .update({ processing_status: 'COMPLETED' })
      .eq('meeting_id', meetingId)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Webhook processing error:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
