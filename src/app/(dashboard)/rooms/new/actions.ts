'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export async function createRoom(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Fetch all user memberships to validate and pick active org
  const { data: memberships } = await supabase
    .from('memberships')
    .select('organization_id')
    .eq('user_id', user.id)

  if (!memberships || memberships.length === 0) {
    return { error: 'No active organization found' }
  }

  const cookieStore = await cookies()
  const cookieOrgId = cookieStore.get('activeOrgId')?.value

  let organization_id = ''
  if (cookieOrgId && memberships.some(m => m.organization_id === cookieOrgId)) {
    organization_id = cookieOrgId
  } else {
    organization_id = memberships[0].organization_id
  }
  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const goal = formData.get('goal') as string
  const ai_instruction = formData.get('ai_instruction') as string

  if (!name || name.trim().length === 0) {
    return { error: 'Room name is required' }
  }

  const { data: room, error } = await supabase
    .from('rooms')
    .insert({
      organization_id,
      name,
      description,
      goal,
      ai_instruction
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating room:', error)
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect(`/rooms/${room.id}`)
}
