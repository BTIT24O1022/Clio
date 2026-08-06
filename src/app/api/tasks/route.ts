import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { title, description, status, priority, meeting_id, assignee } = await request.json()

    let participant_id = null
    if (assignee) {
      const { data: profile } = await supabase
        .from('participant_profiles')
        .select('id')
        .ilike('name', `%${assignee}%`)
        .limit(1)
        .single()
      if (profile) {
        participant_id = profile.id
      } else {
        const { data: newProfile } = await supabase
          .from('participant_profiles')
          .insert([{ name: assignee, role: 'Team Member' }])
          .select('id')
          .single()
        if (newProfile) participant_id = newProfile.id
      }
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert([{
        title: title || description,
        description: description || title,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        meeting_id: meeting_id || null,
        participant_id,
        created_by_ai: false
      }])
      .select()
      .single()

    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, task: data })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { id, title, description, status, priority, assignee } = await request.json()
    if (!id) return NextResponse.json({ success: false, error: 'Task ID required' }, { status: 400 })

    const updates: any = {}
    if (title !== undefined) updates.title = title
    if (description !== undefined) updates.description = description
    if (status !== undefined) updates.status = status
    if (priority !== undefined) updates.priority = priority

    if (assignee !== undefined) {
      if (!assignee) {
        updates.participant_id = null
      } else {
        const { data: profile } = await supabase
          .from('participant_profiles')
          .select('id')
          .ilike('name', `%${assignee}%`)
          .limit(1)
          .single()
        if (profile) {
          updates.participant_id = profile.id
        } else {
          const { data: newProfile } = await supabase
            .from('participant_profiles')
            .insert([{ name: assignee, role: 'Team Member' }])
            .select('id')
            .single()
          if (newProfile) updates.participant_id = newProfile.id
        }
      }
    }

    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, task: data })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, error: 'Task ID required' }, { status: 400 })

    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
