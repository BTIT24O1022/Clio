import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { Button } from '@/components/ui/button'
import { Plus, FolderOpen, Clock, ArrowRight } from 'lucide-react'
import { PageHeader } from '@/components/page-header'

export default async function RoomsIndexPage() {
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
        name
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

  const activeOrg = activeMembership.organizations as unknown as { id: string, name: string }

  // Fetch rooms for this organization
  const { data: rooms } = await supabase
    .from('rooms')
    .select('*')
    .eq('organization_id', activeOrg.id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-full pb-16">
      <PageHeader
        title="Project Rooms & Workspaces"
        description={`Dedicated AI memory containers for ${activeOrg.name}. Each room holds custom AI instructions and meeting transcripts.`}
        crumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Rooms" },
        ]}
        actions={
          <Link
            href="/rooms/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition shadow-sm"
          >
            <Plus className="h-4 w-4" /> New Project Room
          </Link>
        }
      />

      <div className="px-4 md:px-8 py-8 max-w-6xl mx-auto">
        {rooms && rooms.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <Link
                key={room.id}
                href={`/rooms/${room.id}`}
                className="group relative rounded-2xl border border-border bg-card p-6 shadow-xs hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md transition duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <FolderOpen className="h-6 w-6" />
                    </div>
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
                      Active
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors mt-2">
                    {room.name}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {room.description || "No specific goal or description set."}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(room.created_at).toLocaleDateString()}
                  </span>
                  <span className="font-semibold text-primary group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-0.5">
                    Enter Room <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center bg-card/30 max-w-2xl mx-auto">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-muted/60 mx-auto mb-4 text-muted-foreground">
              <FolderOpen className="h-8 w-8" />
            </div>
            <h3 className="font-display text-lg font-bold text-foreground mb-1">No Project Rooms Created Yet</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto mb-6 leading-relaxed">
              Create a project room to group your meeting transcripts, set AI extraction instructions, and generate executive briefs.
            </p>
            <Link href="/rooms/new">
              <Button className="rounded-xl shadow-sm gap-2">
                <Plus className="w-4 h-4" /> Create Your First Room
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
