import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { DecisionsTimelineClient, DecisionRiskItem } from '@/components/DecisionsTimelineClient'
import { MeetingItem } from '@/components/TaskBoardClient'

export default async function DecisionsPage() {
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

  // Fetch rooms
  const { data: rooms } = await supabase
    .from('rooms')
    .select('id, name')
    .eq('organization_id', activeOrgId)

  const roomIds = rooms?.map(r => r.id) || []
  const roomMap = new Map(rooms?.map(r => [r.id, r.name]) || [])

  let combinedKnowledge: DecisionRiskItem[] = []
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
      // Fetch decisions
      const { data: decisions } = await supabase
        .from('decisions')
        .select('*')
        .in('meeting_id', meetingIds)
      
      // Fetch risks
      const { data: risks } = await supabase
        .from('risks')
        .select('*')
        .in('meeting_id', meetingIds)

      const mapItems = (items: any[], type: 'DECISION' | 'RISK'): DecisionRiskItem[] => items.map(item => {
        const meetingInfo = meetingMap.get(item.meeting_id)
        return {
          id: item.id,
          type,
          title: item.title,
          description: item.description,
          rationale: item.rationale,
          severity: item.severity,
          status: item.status,
          meeting_id: item.meeting_id,
          created_at: item.created_at,
          roomName: meetingInfo ? roomMap.get(meetingInfo.roomId) : 'Unknown Project',
          meetingTitle: meetingInfo ? meetingInfo.title : 'Unknown Meeting',
          meetingSummary: meetingInfo ? meetingInfo.summary : null
        }
      })

      combinedKnowledge = [
        ...mapItems(decisions || [], 'DECISION'),
        ...mapItems(risks || [], 'RISK')
      ].sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <DecisionsTimelineClient initialItems={combinedKnowledge} meetings={orgMeetingsList} />
    </div>
  )
}
