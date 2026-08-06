import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Clock, Lightbulb } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { GenerateBriefButton } from '@/components/GenerateBriefButton'
import { ScheduleMeetingModal } from '@/components/ScheduleMeetingModal'
import { EditableBriefView } from '@/components/EditableBriefView'
import { UpcomingMeetingAlert } from '@/components/UpcomingMeetingAlert'

export default async function RoomBriefsPage({ params }: { params: { roomId: string } }) {
  const supabase = await createClient()
  const { roomId } = await params

  // Get Room
  const { data: room } = await supabase.from('rooms').select('*').eq('id', roomId).single()
  if (!room) redirect('/rooms')

  // Fetch briefs
  const { data: briefs } = await supabase
    .from('meeting_briefs')
    .select('*')
    .eq('room_id', roomId)
    .order('generated_at', { ascending: false })

  // Fetch scheduled and active meetings for alert and live status
  const { data: meetings } = await supabase
    .from('meetings')
    .select('*')
    .eq('room_id', roomId)
    .in('status', ['SCHEDULED', 'ACTIVE'])
    .order('scheduled_at', { ascending: true })

  const latestBrief = briefs?.[0]
  const historicalBriefs = briefs?.slice(1) || []

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center space-x-4 mb-2">
        <Link href={`/rooms/${roomId}`} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to {room.name}
        </Link>
      </div>

      <UpcomingMeetingAlert meetings={meetings || []} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meeting Preparation & Briefs</h1>
          <p className="text-muted-foreground mt-1">AI-generated briefs based on your project's memory. Fully customizable before bot dispatch.</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <GenerateBriefButton roomId={roomId} />
          <ScheduleMeetingModal roomId={roomId} roomName={room.name} />
        </div>
      </div>

      {latestBrief ? (
        <div className="mt-6">
          <EditableBriefView brief={latestBrief} />
        </div>
      ) : (
        <Card className="p-12 flex flex-col items-center justify-center text-center text-muted-foreground border-dashed mt-8">
          <Lightbulb className="w-12 h-12 mb-4 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Briefs Generated Yet</h3>
          <p className="max-w-sm mb-6">
            Generate an AI preparation brief or schedule a new meeting. The AI will summarize the project state, suggest an agenda, and highlight open risks.
          </p>
          <div className="flex items-center gap-3">
            <GenerateBriefButton roomId={roomId} />
            <ScheduleMeetingModal roomId={roomId} roomName={room.name} />
          </div>
        </Card>
      )}

      {historicalBriefs.length > 0 && (
        <div className="mt-12 space-y-4 pt-6 border-t">
          <h2 className="text-xl font-bold">Historical Briefs</h2>
          <div className="space-y-3">
            {historicalBriefs.map(brief => (
              <Card key={brief.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm">Brief for {brief.generated_for}</h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{brief.content?.executiveSummary || 'No summary available'}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-4 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(brief.generated_at).toLocaleDateString()}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
