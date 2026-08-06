import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { DashboardShell } from '@/components/DashboardShell'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if user belongs to at least one organization
  const { data: memberships } = await supabase
    .from('memberships')
    .select(`
      role,
      organizations (
        id,
        name
      )
    `)
    .eq('user_id', user.id)

  let activeOrgId = ''
  if (memberships && memberships.length > 0) {
    const cookieStore = await cookies()
    activeOrgId = cookieStore.get('activeOrgId')?.value || ''
    
    // Validate if the cookie org is actually in their memberships
    const isValidOrg = memberships.some(m => (m.organizations as any).id === activeOrgId)
    if (!isValidOrg) {
      activeOrgId = (memberships[0].organizations as any).id
    }
  }

  return (
    <DashboardShell user={user} memberships={memberships || []} activeOrgId={activeOrgId}>
      {children}
    </DashboardShell>
  )
}
