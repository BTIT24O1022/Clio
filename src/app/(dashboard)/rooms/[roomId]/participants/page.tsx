import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Briefcase, Star, Clock, Users } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default async function RoomParticipantsPage({ params }: { params: { roomId: string } }) {
  const supabase = await createClient()
  const { roomId } = await params

  // Get Room and Org ID
  const { data: room } = await supabase.from('rooms').select('*').eq('id', roomId).single()
  if (!room) redirect('/rooms')

  // Fetch all participants in this organization
  const { data: participants } = await supabase
    .from('participant_profiles')
    .select('*')
    .eq('organization_id', room.organization_id)
    .order('last_seen', { ascending: false })

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center space-x-4 mb-2">
        <Link href={`/rooms/${roomId}`} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to {room.name}
        </Link>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Participants</h1>
          <p className="text-muted-foreground mt-1">Intelligence gathered on team members and stakeholders.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-8">
        {participants?.map(p => (
          <Card key={p.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2 flex flex-row items-center space-y-0 gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <CardTitle className="text-lg">{p.name}</CardTitle>
                <div className="text-xs text-muted-foreground mt-1">{p.role || 'Participant'}</div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div>
                <h4 className="text-xs font-semibold uppercase text-gray-500 flex items-center mb-2">
                  <Star className="w-3 h-3 mr-1" /> Expertise
                </h4>
                <div className="flex flex-wrap gap-1">
                  {p.expertise && p.expertise.length > 0 ? (
                    p.expertise.map((exp: string, i: number) => (
                      <span key={i} className="inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
                        {exp}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400">None detected</span>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="text-xs font-semibold uppercase text-gray-500 flex items-center mb-2">
                  <Briefcase className="w-3 h-3 mr-1" /> Responsibilities
                </h4>
                <ul className="text-xs space-y-1 list-disc list-inside text-gray-700">
                  {p.responsibilities && p.responsibilities.length > 0 ? (
                    p.responsibilities.map((resp: string, i: number) => (
                      <li key={i}>{resp}</li>
                    ))
                  ) : (
                    <span className="text-gray-400">None detected</span>
                  )}
                </ul>
              </div>

              <div className="pt-2 border-t text-xs text-gray-400 flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                Last seen: {new Date(p.last_seen).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}

        {(!participants || participants.length === 0) && (
          <Card className="col-span-full p-12 flex flex-col items-center justify-center text-center text-muted-foreground border-dashed">
            <Users className="w-12 h-12 mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No participants identified yet</h3>
            <p className="max-w-sm mb-4">
              When AI processes your meetings, it will automatically build profiles for participants based on what they say.
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
