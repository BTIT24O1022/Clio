import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, CheckCircle2, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default async function IntegrationsPage({
  searchParams
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const resolvedSearchParams = await searchParams;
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

  // Fetch active integrations for this org
  const { data: integrations } = await supabase
    .from('organization_integrations')
    .select('*')
    .eq('organization_id', activeOrgId)

  const googleIntegration = integrations?.find(i => i.provider === 'google')
  const isGoogleConnected = !!googleIntegration

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Integrations</h1>
        <p className="text-muted-foreground">Manage connections to third-party tools for your organization.</p>
      </div>

      {resolvedSearchParams.success === 'google_connected' && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md flex items-center">
          <CheckCircle2 className="w-5 h-5 mr-2" />
          Google Calendar successfully connected!
        </div>
      )}
      
      {resolvedSearchParams.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          Failed to connect: {resolvedSearchParams.error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Google Calendar Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>Google Calendar</CardTitle>
            </div>
            <CardDescription>
              Sync meetings, get scheduling suggestions, and attach AI summaries directly to calendar invites.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isGoogleConnected ? (
              <div className="flex items-center text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-md">
                <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
                Connected as <strong className="ml-1">{googleIntegration.metadata?.email || 'Unknown'}</strong>
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                Not connected
              </div>
            )}
          </CardContent>
          <CardFooter>
            {isGoogleConnected ? (
              <form action="/api/integrations/google/disconnect" method="POST" className="w-full">
                <input type="hidden" name="orgId" value={activeOrgId} />
                <Button type="submit" variant="outline" className="w-full text-red-600 hover:text-red-700 hover:bg-red-50">
                  Disconnect
                </Button>
              </form>
            ) : (
              <Link href={`/api/integrations/google?orgId=${activeOrgId}`} className="w-full">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">Connect Google</Button>
              </Link>
            )}
          </CardFooter>
        </Card>
        
        {/* Slack Card (Mock) */}
        <Card className="opacity-60 cursor-not-allowed relative overflow-hidden">
          <div className="absolute inset-0 bg-gray-50/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
            <span className="bg-white px-3 py-1 rounded-full text-xs font-semibold shadow-sm border">Coming Soon</span>
          </div>
          <CardHeader>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-purple-100 p-2 rounded-lg">
                <div className="w-6 h-6 flex items-center justify-center font-bold text-purple-600">S</div>
              </div>
              <CardTitle>Slack</CardTitle>
            </div>
            <CardDescription>
              Automatically push meeting summaries and task assignments to your team's channels.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" className="w-full" disabled>Connect Slack</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
