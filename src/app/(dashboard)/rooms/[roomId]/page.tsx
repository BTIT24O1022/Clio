import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Video, FileText, Upload, Calendar, Users, Lightbulb, Target, ArrowRight, Plus, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react'
import { SchedulerApprovalWidget } from '@/components/SchedulerApprovalWidget'
import { AskChiefOfStaff } from '@/components/AskChiefOfStaff'
import { PageHeader } from '@/components/page-header'
import { AvatarStack } from '@/components/avatar'
import { EditMeetingButton } from '@/components/EditMeetingButton'
import { UpcomingMeetingAlert } from '@/components/UpcomingMeetingAlert'
import { cn } from '@/lib/utils'

export default async function RoomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const supabase = await createClient()
  
  const { roomId } = await params
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch room details
  const { data: room, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .single()

  if (error || !room) {
    redirect('/rooms')
  }

  // Fetch meetings in this room
  const { data: meetings } = await supabase
    .from('meetings')
    .select('*, meeting_transcripts(*)')
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })

  const meetingIds = meetings?.map((meeting) => meeting.id) || []
  const [tasksResult, decisionsResult, risksResult] = meetingIds.length > 0
    ? await Promise.all([
        supabase.from('tasks').select('id, status').in('meeting_id', meetingIds),
        supabase.from('decisions').select('id').in('meeting_id', meetingIds),
        supabase.from('risks').select('id, status').in('meeting_id', meetingIds),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }]

  const openTaskCount = tasksResult.data?.filter((task) => task.status !== 'DONE').length || 0
  const openRiskCount = risksResult.data?.filter((risk) => risk.status !== 'CLOSED').length || 0
  const stats = [
    { label: 'Total Meetings', value: meetings?.length || 0, icon: Video, color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Open Tasks', value: openTaskCount, icon: CheckCircle2, color: 'text-green-500 bg-green-500/10' },
    { label: 'Decisions Logged', value: decisionsResult.data?.length || 0, icon: Sparkles, color: 'text-purple-500 bg-purple-500/10' },
    { label: 'Open Risks', value: openRiskCount, icon: AlertCircle, color: 'text-amber-500 bg-amber-500/10' },
  ]

  // Check if there is a pending scheduler job waiting for leader approval
  const { data: pendingJob } = await supabase
    .from('scheduler_jobs')
    .select('*')
    .eq('room_id', roomId)
    .eq('leader_status', 'WAITING')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  return (
    <div className="min-h-full pb-16">
      <PageHeader
        title={room.name}
        description={room.description || "Project workspace and organizational memory container."}
        crumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Rooms", href: "/rooms" },
          { label: room.name },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/rooms/${roomId}/briefs`}>
              <Button variant="outline" size="sm" className="rounded-xl border-border bg-card hover:bg-sidebar-accent text-foreground shadow-2xs gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                Prep Next Meeting
              </Button>
            </Link>
            <Link href={`/rooms/${roomId}/participants`}>
              <Button variant="outline" size="sm" className="rounded-xl border-border bg-card hover:bg-sidebar-accent text-foreground shadow-2xs gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-500" />
                Participants
              </Button>
            </Link>
            <Link href={`/rooms/${roomId}/meetings/new`}>
              <Button size="sm" className="rounded-xl bg-primary text-primary-foreground hover:opacity-90 shadow-sm gap-1.5 font-medium">
                <Upload className="w-3.5 h-3.5" />
                Upload Meeting
              </Button>
            </Link>
          </div>
        }
      />

      <div className="px-4 md:px-8 py-8 space-y-8 max-w-7xl mx-auto">
        {pendingJob && <SchedulerApprovalWidget job={pendingJob} />}
        <UpcomingMeetingAlert meetings={meetings || []} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Project goal */}
          <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card p-6 shadow-xs lg:col-span-1">
            <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider mb-2">
              <Target className="w-4 h-4" /> Project Goal & North Star
            </div>
            <p className="font-display text-base font-semibold text-foreground mt-1 leading-relaxed">
              {room.goal || 'No specific project goal set for this room yet.'}
            </p>
            <div className="mt-4 pt-3 border-t border-border/50 text-xs text-muted-foreground">
              Status: Active
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-2">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{stat.label}</span>
                  <div className={cn('rounded-xl p-2', stat.color)}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-foreground">{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
        {/* AI Chief of Staff Widget */}
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <AskChiefOfStaff roomId={roomId} />
        </div>

        {/* Meeting Timeline Section */}
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="font-display text-xl font-bold text-foreground">Meeting Timeline & Memory</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Recordings, transcripts, and structured notes stored in this room.</p>
            </div>
            <Link href={`/rooms/${roomId}/meetings/new`}>
              <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Add Transcript
              </Button>
            </Link>
          </div>

          {meetings && meetings.length > 0 ? (
            <div className="space-y-4">
              {meetings.map((meeting) => {
                const transcript = Array.isArray(meeting.meeting_transcripts) 
                  ? meeting.meeting_transcripts[0] 
                  : meeting.meeting_transcripts

                return (
                  <div
                    key={meeting.id}
                    className="group rounded-2xl border border-border bg-card p-6 shadow-xs hover:border-primary/40 hover:shadow-md transition duration-200 flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex items-start space-x-4 min-w-0 flex-1">
                      <div className="p-3 bg-primary/10 rounded-2xl text-primary shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Video className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                            <Link href={`/meetings/${meeting.id}`} className="hover:underline">
                              {meeting.title || "Untitled Meeting"}
                            </Link>
                          </h3>
                          <span className={cn(
                            "text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider",
                            meeting.status === 'SCHEDULED' 
                              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' 
                              : 'bg-green-500/10 text-green-600 dark:text-green-400'
                          )}>
                            {meeting.status === 'SCHEDULED' ? 'SCHEDULED' : (transcript?.processing_status || 'COMPLETED')}
                          </span>
                        </div>

                        {meeting.description && (
                          <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 bg-muted/30 p-2 rounded-lg border border-border/40">
                            {meeting.description}
                          </p>
                        )}

                        <div className="flex items-center text-xs text-muted-foreground mt-2 space-x-4 flex-wrap gap-y-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {meeting.scheduled_at ? new Date(meeting.scheduled_at).toLocaleDateString() : new Date(meeting.started_at || meeting.created_at).toLocaleDateString()}
                          </span>
                          {transcript && (
                            <span className="flex items-center gap-1 text-primary font-medium bg-primary/5 px-2 py-0.5 rounded-md">
                              <FileText className="w-3.5 h-3.5" />
                              {transcript.word_count || 0} words analyzed
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-border/50">
                      <AvatarStack users={["Host", "Guest"]} size={26} />
                      
                      <div className="flex items-center gap-2">
                        {meeting.meet_link && meeting.status !== 'COMPLETED' && (
                          <Link href={`/meetings/${meeting.id}/join`}>
                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs text-xs font-semibold px-4">
                              Join Call
                            </Button>
                          </Link>
                        )}
                        <EditMeetingButton meeting={meeting} variant="outline" />
                        <Link href={`/meetings/${meeting.id}`}>
                          <Button variant="outline" size="sm" className="rounded-xl border-border hover:bg-sidebar-accent text-xs gap-1 group-hover:border-primary/30">
                            View Memory <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-12 flex flex-col items-center justify-center text-center bg-card/30">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-muted/60 mb-4 text-muted-foreground">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground mb-1">No Meetings Recorded Yet</h3>
              <p className="text-xs text-muted-foreground max-w-sm mb-6 leading-relaxed">
                Upload your first meeting recording or transcript to start building organizational memory and extracting decisions.
              </p>
              <Link href={`/rooms/${roomId}/meetings/new`}>
                <Button className="rounded-xl shadow-sm gap-2">
                  <Upload className="w-4 h-4" /> Upload Transcript
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
