import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { Button } from '@/components/ui/button'
import { Plus, FolderOpen, CalendarClock, ArrowRight, Clock } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { AvatarStack } from '@/components/avatar'
import { cn } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user's organizations
  const { data: memberships, error } = await supabase
    .from('memberships')
    .select(`
      role,
      organizations (
        id,
        name,
        slug
      )
    `)
    .eq('user_id', user.id)

  if (error || !memberships || memberships.length === 0) {
    redirect('/organizations/new')
  }

  const cookieStore = await cookies()
  const cookieOrgId = cookieStore.get('activeOrgId')?.value
  
  let activeMembership = memberships.find(m => (m.organizations as any).id === cookieOrgId)
  if (!activeMembership) {
    activeMembership = memberships[0]
  }

  const activeOrg = activeMembership.organizations as unknown as { id: string, name: string, slug: string }

  // Fetch rooms for this organization
  const { data: rooms } = await supabase
    .from('rooms')
    .select('*')
    .eq('organization_id', activeOrg.id)
    .order('created_at', { ascending: false })

  const roomIds = rooms?.map(r => r.id) || []

  // Fetch upcoming meetings
  let upcomingMeetingsCount = 0
  if (roomIds.length > 0) {
    const { count } = await supabase
      .from('meetings')
      .select('*', { count: 'exact', head: true })
      .in('room_id', roomIds)
      .eq('status', 'SCHEDULED')
    upcomingMeetingsCount = count || 0
  }

  // Fetch pending tasks
  let pendingTasksCount = 0
  if (roomIds.length > 0) {
    const { data: orgMeetings } = await supabase
      .from('meetings')
      .select('id')
      .in('room_id', roomIds)
    
    const meetingIds = orgMeetings?.map(m => m.id) || []
    
    if (meetingIds.length > 0) {
      const { count } = await supabase
        .from('meeting_tasks')
        .select('*', { count: 'exact', head: true })
        .in('meeting_id', meetingIds)
        .neq('status', 'DONE')
      pendingTasksCount = count || 0
    }
  }

  // Fetch recent activity (latest processed meetings)
  let recentMeetings: any[] = []
  if (roomIds.length > 0) {
    const { data } = await supabase
      .from('meetings')
      .select('*, rooms(name)')
      .in('room_id', roomIds)
      .order('updated_at', { ascending: false })
      .limit(6)
    recentMeetings = data || []
  }

  const userName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  const stats = [
    { label: "Active Rooms", value: rooms?.length || 0, delta: "+Project spaces" },
    { label: "Upcoming Meetings", value: upcomingMeetingsCount, delta: "+Scheduled" },
    { label: "Pending Tasks", value: pendingTasksCount, delta: "Needs action" },
    { label: "Organization Role", value: activeMembership.role, delta: activeOrg.name },
  ]

  return (
    <div className="min-h-full pb-12">
      <PageHeader
        title={`Good afternoon, ${userName}`}
        description="Here's what your organization is remembering and acting upon today."
        actions={
          <Link
            href="/rooms/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition shadow-sm"
          >
            <Plus className="h-4 w-4" /> New Project Room
          </Link>
        }
      />

      <div className="px-4 md:px-8 py-8 space-y-8">
        {/* Metric Stat Cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-sidebar-ring/40 transition-colors"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {s.label}
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div className="font-display text-3xl font-bold text-foreground">
                  {s.value}
                </div>
                <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {s.delta}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 2-Column Main Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left / Main Column: Project Rooms */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-lg font-semibold tracking-tight">Project Rooms & Workspaces</h2>
              <Link href="/rooms" className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {rooms && rooms.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {rooms.map((room) => (
                  <Link
                    key={room.id}
                    href={`/rooms/${room.id}`}
                    className="group relative rounded-2xl border border-border bg-card p-5 shadow-xs hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md transition duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          <FolderOpen className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
                          Active
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-foreground group-hover:text-primary transition-colors mt-2">
                        {room.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {room.description || "No specific goal or description set."}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(room.created_at).toLocaleDateString()}
                      </span>
                      <span className="font-semibold text-primary group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-0.5">
                        Open Room <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-12 text-center bg-card/30">
                <FolderOpen className="h-10 w-10 mx-auto mb-3 text-muted-foreground/60" />
                <h3 className="font-display text-base font-semibold text-foreground mb-1">No Project Rooms Yet</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-5">
                  Create a room to start organizing meeting recordings, AI transcripts, action items, and chief-of-staff briefs.
                </p>
                <Link href="/rooms/new">
                  <Button className="rounded-xl shadow-sm">Create Your First Room</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Right Column: Recent Meetings & Activity */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-lg font-semibold tracking-tight">Recent Meetings</h2>
              <span className="text-xs text-muted-foreground">Latest activity</span>
            </div>

            {recentMeetings && recentMeetings.length > 0 ? (
              <div className="space-y-3">
                {recentMeetings.map((meeting) => (
                  <Link
                    key={meeting.id}
                    href={`/meetings/${meeting.id}`}
                    className="group block rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition-colors shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate text-foreground group-hover:text-primary transition-colors">
                            {meeting.title || "Untitled Meeting"}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          in <span className="font-medium text-foreground/80">{meeting.rooms?.name || "Project Room"}</span>
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0",
                          meeting.status === "COMPLETED"
                            ? "bg-green-500/10 text-green-600 dark:text-green-400"
                            : meeting.status === "SCHEDULED"
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                            : "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                        )}
                      >
                        {meeting.status}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-border/50 text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <AvatarStack
                          users={["Leader", "Participant"]}
                          size={20}
                        />
                      </div>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(meeting.updated_at || meeting.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center bg-card/30">
                <CalendarClock className="h-8 w-8 mx-auto mb-2 text-muted-foreground/60" />
                <p className="text-xs text-muted-foreground">
                  No meetings recorded yet. Upload a transcript or connect a bot to see recent activity here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
