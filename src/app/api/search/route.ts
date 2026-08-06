import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')

    if (!q || q.length < 2) {
      return NextResponse.json({ results: [] })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const cookieStore = await cookies()
    const activeOrgId = cookieStore.get('activeOrgId')?.value

    if (!activeOrgId) {
       return NextResponse.json({ results: [] })
    }

    // Ensure the user actually has access to this org
    const { data: memberships } = await supabase
      .from('memberships')
      .select('id')
      .eq('user_id', user.id)
      .eq('organization_id', activeOrgId)
      .single()

    if (!memberships) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // 1. Fetch all rooms in this org
    const { data: rooms } = await supabase.from('rooms').select('id, name').eq('organization_id', activeOrgId)
    const roomIds = rooms?.map(r => r.id) || []
    const roomMap = new Map(rooms?.map(r => [r.id, r.name]) || [])

    if (roomIds.length === 0) return NextResponse.json({ results: [] })

    // 2. Search Meetings
    const { data: meetings } = await supabase
      .from('meetings')
      .select('id, title, room_id, created_at')
      .in('room_id', roomIds)
      .ilike('title', `%${q}%`)
      .limit(5)

    const allOrgMeetings = await supabase.from('meetings').select('id, title, room_id').in('room_id', roomIds)
    const orgMeetingIds = allOrgMeetings.data?.map(m => m.id) || []
    const meetingMap = new Map(allOrgMeetings.data?.map(m => [m.id, { title: m.title, roomId: m.room_id }]) || [])

    let tasks: any[] = []
    let decisions: any[] = []
    let risks: any[] = []

    if (orgMeetingIds.length > 0) {
      // 3. Search Tasks
      const { data: matchedTasks } = await supabase
        .from('tasks')
        .select('*')
        .in('meeting_id', orgMeetingIds)
        .or(`title.ilike.%${q}%,description.ilike.%${q}%`)
        .limit(5)
      tasks = matchedTasks || []

      // 4. Search Decisions
      const { data: matchedDecisions } = await supabase
        .from('decisions')
        .select('*')
        .in('meeting_id', orgMeetingIds)
        .or(`title.ilike.%${q}%,description.ilike.%${q}%,rationale.ilike.%${q}%`)
        .limit(5)
      decisions = matchedDecisions || []

      // 5. Search Risks
      const { data: matchedRisks } = await supabase
        .from('risks')
        .select('*')
        .in('meeting_id', orgMeetingIds)
        .or(`title.ilike.%${q}%,description.ilike.%${q}%`)
        .limit(5)
      risks = matchedRisks || []
    }

    const results = []

    // Format Meetings
    for (const m of meetings || []) {
      results.push({
        id: m.id,
        type: 'MEETING',
        title: m.title,
        subtitle: roomMap.get(m.room_id),
        url: `/meetings/${m.id}`
      })
    }

    // Format Tasks
    for (const t of tasks) {
      const mInfo = meetingMap.get(t.meeting_id)
      results.push({
        id: t.id,
        type: 'TASK',
        title: t.title || t.description,
        subtitle: `${mInfo ? roomMap.get(mInfo.roomId) : ''} • Status: ${t.status || 'TODO'}`,
        url: `/meetings/${t.meeting_id}` // Link to meeting
      })
    }

    // Format Decisions
    for (const d of decisions) {
      const mInfo = meetingMap.get(d.meeting_id)
      results.push({
        id: d.id,
        type: 'DECISION',
        title: d.title || d.description,
        subtitle: mInfo ? roomMap.get(mInfo.roomId) : '',
        url: `/meetings/${d.meeting_id}`
      })
    }

    // Format Risks
    for (const r of risks) {
      const mInfo = meetingMap.get(r.meeting_id)
      results.push({
        id: r.id,
        type: 'RISK',
        title: r.title || r.description,
        subtitle: mInfo ? roomMap.get(mInfo.roomId) : '',
        url: `/meetings/${r.meeting_id}`
      })
    }

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Search API Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
