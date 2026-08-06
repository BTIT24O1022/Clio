import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PATCH(request: Request, { params }: { params: Promise<{ briefId: string }> }) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { briefId } = await params
    if (!briefId) {
      return NextResponse.json({ error: 'Brief ID required' }, { status: 400 })
    }

    const { content } = await request.json()
    if (!content) {
      return NextResponse.json({ error: 'Content required' }, { status: 400 })
    }

    const { data: brief, error: updateError } = await supabase
      .from('meeting_briefs')
      .update({
        content,
        is_edited: true
      })
      .eq('id', briefId)
      .select('*')
      .single()

    if (updateError) {
      throw updateError
    }

    return NextResponse.json({ success: true, brief })
  } catch (error: any) {
    console.error('Error updating brief:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
