import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { type, title, description, rationale, severity, status, meeting_id } = await request.json()
    const table = (type === 'RISK' || type === 'risk') ? 'risks' : 'decisions'

    const payload: any = {
      title: title || description,
      description: description || title,
      status: status || (table === 'risks' ? 'OPEN' : 'ACTIVE'),
      meeting_id: meeting_id || null
    }

    if (table === 'decisions') {
      payload.rationale = rationale || description
    } else {
      payload.severity = severity || 'MEDIUM'
    }

    const { data, error } = await supabase
      .from(table)
      .insert([payload])
      .select()
      .single()

    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, item: { ...data, type: table === 'risks' ? 'RISK' : 'DECISION' } })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { id, type, title, description, rationale, severity, status } = await request.json()
    if (!id) return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 })

    const table = (type === 'RISK' || type === 'risk') ? 'risks' : 'decisions'
    const updates: any = {}
    if (title !== undefined) updates.title = title
    if (description !== undefined) updates.description = description
    if (status !== undefined) updates.status = status
    if (table === 'decisions' && rationale !== undefined) updates.rationale = rationale
    if (table === 'risks' && severity !== undefined) updates.severity = severity

    const { data, error } = await supabase
      .from(table)
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, item: { ...data, type: table === 'risks' ? 'RISK' : 'DECISION' } })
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
    const type = searchParams.get('type')
    if (!id) return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 })

    const table = (type === 'RISK' || type === 'risk') ? 'risks' : 'decisions'
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
