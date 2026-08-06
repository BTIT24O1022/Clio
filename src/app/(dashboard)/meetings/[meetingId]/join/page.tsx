import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Video, User, Mail, ArrowRight } from 'lucide-react'
import { joinMeetingAction } from './actions'

export default async function JoinGatePage({ params }: { params: Promise<{ meetingId: string }> }) {
  const { meetingId } = await params
  const supabase = await createClient()

  // We check if the user is authenticated (leader) or not.
  // Actually, participants might not be authenticated users in this app.
  // Wait, if they are authenticated, we can prepopulate. If not, they have to enter it.
  // However, since this route is under (dashboard), it is protected by middleware or layout!
  // Let's assume they are authenticated (team members).
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Fetch meeting details
  const { data: meeting, error } = await supabase
    .from('meetings')
    .select('*, rooms(organization_id, name)')
    .eq('id', meetingId)
    .single()

  if (error || !meeting || !meeting.meet_link) {
    redirect('/rooms')
  }

  // Fetch user profile (to prepopulate)
  const { data: profile } = await supabase
    .from('participant_profiles')
    .select('name, email')
    .eq('organization_id', meeting.rooms.organization_id)
    .eq('email', user.email)
    .single()

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-primary/20">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            <Video className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Join Meeting</CardTitle>
          <CardDescription>
            {meeting.title} • {meeting.rooms.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={joinMeetingAction} className="space-y-6">
            <input type="hidden" name="meetingId" value={meetingId} />
            <input type="hidden" name="orgId" value={meeting.rooms.organization_id} />
            <input type="hidden" name="meetLink" value={meeting.meet_link} />
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Your Name</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input 
                    id="name" 
                    name="name" 
                    placeholder="Enter your name" 
                    className="pl-9"
                    defaultValue={profile?.name || ''}
                    required 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Organizational Email</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    placeholder="you@company.com" 
                    className="pl-9"
                    defaultValue={profile?.email || user.email || ''}
                    required 
                  />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full text-lg h-12">
              Join meeting now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-xs text-muted-foreground text-center">
          By joining, you will be recorded as a participant for AI insights generation.
        </CardFooter>
      </Card>
    </div>
  )
}
