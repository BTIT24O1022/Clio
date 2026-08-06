import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { ArrowLeft, Clock, Calendar, MessageSquare, PlayCircle, FileText, CheckCircle2, AlertTriangle, Lightbulb, Users } from 'lucide-react'
import { AutoRefresh } from '@/components/AutoRefresh'
import { SyncTranscriptWidget } from '@/components/SyncTranscriptWidget'
import { ActiveMeetingWidget } from '@/components/ActiveMeetingWidget'
import { EditMeetingButton } from '@/components/EditMeetingButton'

export default async function MeetingPage({ params }: { params: { meetingId: string } }) {
  const supabase = await createClient()
  
  const { meetingId } = await params
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch meeting, transcript, tasks, decisions, risks
  const { data: meeting, error } = await supabase
    .from('meetings')
    .select(`
      *,
      meeting_transcripts(*),
      rooms (id, name),
      tasks(*),
      decisions(*),
      risks(*),
      meeting_participants(
        role,
        participant_profiles (
          id,
          name,
          expertise
        )
      )
    `)
    .eq('id', meetingId)
    .single()

  if (error || !meeting) {
    redirect('/rooms')
  }

  const room = Array.isArray(meeting.rooms) ? meeting.rooms[0] : meeting.rooms
  const transcript = Array.isArray(meeting.meeting_transcripts) 
    ? meeting.meeting_transcripts[0] 
    : meeting.meeting_transcripts

  const tasks = meeting.tasks || []
  const decisions = meeting.decisions || []
  const risks = meeting.risks || []
  const participants = meeting.meeting_participants || []

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <AutoRefresh shouldRefresh={transcript?.processing_status === 'PENDING'} />
      <div className="flex items-center space-x-4 mb-2">
        <Link href={`/rooms/${meeting.room_id}`} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to {room?.name || 'Room'}
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold tracking-tight">{meeting.title}</h1>
            <EditMeetingButton meeting={meeting} variant="outline" />
          </div>
          {meeting.description && (
            <p className="text-sm text-muted-foreground mt-2 max-w-3xl leading-relaxed bg-muted/40 p-3 rounded-xl border border-border/50">
              {meeting.description}
            </p>
          )}
          <div className="flex items-center text-sm text-muted-foreground mt-2 space-x-6">
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              {new Date(meeting.started_at).toLocaleDateString()}
            </span>
            <span className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              {new Date(meeting.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="flex items-center">
              <MessageSquare className="w-4 h-4 mr-2" />
              {transcript?.word_count || 0} words
            </span>
            <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${transcript?.processing_status === 'COMPLETED' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
              {transcript?.processing_status || 'PENDING'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Left Column: AI Processing Output */}
        <div className="lg:col-span-1 space-y-6">
          {transcript?.processing_status === 'COMPLETED' ? (
            <div className="space-y-6">
              {transcript?.metadata?.summary && (
                <Card className="bg-gradient-to-br from-indigo-50/80 via-purple-50/40 to-white border-indigo-200/80 shadow-xs">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center text-indigo-950 font-display">
                      <Lightbulb className="w-5 h-5 mr-2 text-indigo-600" />
                      Executive Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-indigo-950/90 leading-relaxed font-normal">
                      {transcript.metadata.summary}
                    </p>
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Users className="w-5 h-5 mr-2 text-indigo-600" />
                    Participants ({participants.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {participants.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {participants.map((mp: any) => {
                        const profile = Array.isArray(mp.participant_profiles) ? mp.participant_profiles[0] : mp.participant_profiles
                        if (!profile) return null
                        return (
                          <div key={profile.id} className="text-sm bg-indigo-50 border border-indigo-100 text-indigo-900 px-2 py-1 rounded-md flex flex-col">
                            <span className="font-semibold">{profile.name}</span>
                            <span className="text-[10px] text-indigo-600 uppercase font-bold">{mp.role}</span>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No participants identified.</p>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <CheckCircle2 className="w-5 h-5 mr-2 text-green-600" />
                    Action Items ({tasks.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {tasks.length > 0 ? (
                    <ul className="space-y-3">
                      {tasks.map((task: any) => (
                        <li key={task.id} className="text-sm border-l-2 border-primary pl-3 py-1">
                          <p className="font-medium text-gray-900">{task.title}</p>
                          {task.description && <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>}
                          <span className="inline-block mt-1 text-[10px] uppercase font-bold text-gray-500">{task.status}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No tasks extracted.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Lightbulb className="w-5 h-5 mr-2 text-blue-600" />
                    Decisions ({decisions.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {decisions.length > 0 ? (
                    <ul className="space-y-3">
                      {decisions.map((dec: any) => (
                        <li key={dec.id} className="text-sm bg-blue-50/50 p-3 rounded-md">
                          <p className="font-medium text-blue-900">{dec.title}</p>
                          {dec.rationale && <p className="text-xs text-blue-700/80 mt-1 italic">"{dec.rationale}"</p>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No decisions recorded.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                    Risks ({risks.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {risks.length > 0 ? (
                    <ul className="space-y-3">
                      {risks.map((risk: any) => (
                        <li key={risk.id} className="text-sm border border-red-100 bg-red-50 p-3 rounded-md">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-medium text-red-900">{risk.title}</p>
                            <span className="text-[10px] font-bold text-red-600 uppercase px-1.5 py-0.5 bg-red-100 rounded">{risk.severity}</span>
                          </div>
                          {risk.description && <p className="text-xs text-red-800/80 mt-0.5">{risk.description}</p>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No risks identified.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <PlayCircle className="w-5 h-5 mr-2 text-primary" />
                  AI Analysis Pending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  The AI is currently processing this transcript to extract tasks, decisions, risks, and a summary.
                  <br/><br/>
                  If this is a local environment, make sure n8n is running and the workflow is active!
                </p>
                <div className="space-y-2">
                  <div className="h-2 bg-primary/20 rounded animate-pulse w-full"></div>
                  <div className="h-2 bg-primary/20 rounded animate-pulse w-5/6"></div>
                  <div className="h-2 bg-primary/20 rounded animate-pulse w-4/6"></div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Raw Transcript */}
        <div className="lg:col-span-2">
          {!transcript && (
            meeting.status === 'ACTIVE' 
              ? <ActiveMeetingWidget meetingId={meeting.id} />
              : <SyncTranscriptWidget meetingId={meeting.id} />
          )}
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <FileText className="w-5 h-5 mr-2" />
                Raw Transcript
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 p-6 rounded-lg min-h-[500px] whitespace-pre-wrap font-mono text-sm leading-relaxed text-gray-800">
                {transcript?.raw_text || transcript?.transcript_text || 'No transcript text found.'}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
