'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function joinMeetingAction(formData: FormData) {
  const supabase = await createClient()

  const meetingId = formData.get('meetingId') as string
  const orgId = formData.get('orgId') as string
  const meetLink = formData.get('meetLink') as string
  const name = formData.get('name') as string
  const email = formData.get('email') as string

  if (!meetingId || !orgId || !meetLink || !name || !email) {
    redirect('/rooms')
  }

  // 1. Upsert participant_profile
  // We need to either find an existing profile by email + orgId, or create one.
  const { data: existingProfile } = await supabase
    .from('participant_profiles')
    .select('id')
    .eq('organization_id', orgId)
    .eq('email', email)
    .single()

  let participantId = existingProfile?.id

  if (!participantId) {
    const { data: newProfile } = await supabase
      .from('participant_profiles')
      .insert({
        organization_id: orgId,
        name,
        email,
        role: 'Participant' // default role
      })
      .select('id')
      .single()
      
    if (newProfile) {
      participantId = newProfile.id
    }
  } else {
    // Optionally update name if it changed
    await supabase
      .from('participant_profiles')
      .update({ name })
      .eq('id', participantId)
  }

  // 2. Add to meeting_participants
  if (participantId) {
    // Check if already in meeting to avoid unique constraint errors
    const { data: existingParticipant } = await supabase
      .from('meeting_participants')
      .select('participant_id')
      .eq('meeting_id', meetingId)
      .eq('participant_id', participantId)
      .single()

    if (!existingParticipant) {
      await supabase
        .from('meeting_participants')
        .insert({
          meeting_id: meetingId,
          participant_id: participantId,
          role: 'attendee'
        })
    }
  }

  // 3. Trigger instant meeting start, bot dispatch, and GCal update!
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  try {
    const res = await fetch(`${appUrl}/api/meetings/${meetingId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ triggeredBy: email })
    })
    const data = await res.json()
    console.log('[Join Action] Start API response:', data)
  } catch (err) {
    console.error('Error triggering bot dispatch on join:', err)
  }

  // 4. Redirect to Google Meet
  redirect(meetLink)
}
