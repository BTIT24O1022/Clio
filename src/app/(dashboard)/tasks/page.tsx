import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { TaskBoardClient, TaskItem, MeetingItem } from '@/components/TaskBoardClient'

export default async function TasksPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get active organization
  const { data: memberships } = await supabase
    .from('memberships')
    .select('organization_id')
    .eq('user_id', user.id)

  if (!memberships || memberships.length === 0) {
    redirect('/organizations/new')
  }

  const cookieStore = await cookies()
  const cookieOrgId = cookieStore.get('activeOrgId')?.value

  const isValidOrg = memberships.some(m => m.organization_id === cookieOrgId)
  const activeOrgId = isValidOrg ? cookieOrgId : memberships[0].organization_id

  // Fetch rooms for this org
  const { data: rooms } = await supabase
    .from('rooms')
    .select('id, name')
    .eq('organization_id', activeOrgId)

  const roomIds = rooms?.map(r => r.id) || []
  const roomMap = new Map(rooms?.map(r => [r.id, r.name]) || [])

  // Fetch all tasks in these rooms
  let tasks: TaskItem[] = []
  let orgMeetingsList: MeetingItem[] = []

  if (roomIds.length > 0) {
    const { data: orgMeetings } = await supabase
      .from('meetings')
      .select('id, room_id, title, meeting_transcripts(metadata)')
      .in('room_id', roomIds)
    
    orgMeetingsList = orgMeetings?.map(m => ({
      id: m.id,
      title: m.title,
      room_id: m.room_id,
      roomName: roomMap.get(m.room_id) || 'Unknown Project'
    })) || []

    const meetingIds = orgMeetings?.map(m => m.id) || []
    const meetingMap = new Map(orgMeetings?.map(m => {
      const tr = Array.isArray(m.meeting_transcripts) ? m.meeting_transcripts[0] : m.meeting_transcripts;
      return [m.id, { title: m.title, roomId: m.room_id, summary: tr?.metadata?.summary || null }]
    }) || [])

    if (meetingIds.length > 0) {
      const { data } = await supabase
        .from('tasks')
        .select('*, participant_profiles(name)')
        .in('meeting_id', meetingIds)
        .order('created_at', { ascending: false })
      
      tasks = data?.map(task => {
        const meetingInfo = meetingMap.get(task.meeting_id)
        return {
          id: task.id,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignee: task.participant_profiles?.name || task.assignee || 'Unassigned',
          meeting_id: task.meeting_id,
          roomName: meetingInfo ? roomMap.get(meetingInfo.roomId) : 'Unknown Project',
          meetingTitle: meetingInfo ? meetingInfo.title : 'Unknown Meeting',
          meetingSummary: meetingInfo ? meetingInfo.summary : null
        }
      }) || []
    }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <TaskBoardClient initialTasks={tasks} meetings={orgMeetingsList} />
    </div>
  )
}
