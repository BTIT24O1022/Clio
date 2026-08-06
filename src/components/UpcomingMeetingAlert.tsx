'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Video, ArrowRight, X, Clock, BellRing, CheckCircle, Loader2, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export function UpcomingMeetingAlert({ meetings }: { meetings: any[] }) {
  const [activeAlert, setActiveAlert] = useState<any | null>(null)
  const [dismissedIds, setDismissedIds] = useState<string[]>([])
  const [endingId, setEndingId] = useState<string | null>(null)
  const [startingId, setStartingId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    const checkMeetings = () => {
      if (!meetings || meetings.length === 0) return
      const now = new Date().getTime()
      // Find any SCHEDULED meeting that is within 15 mins before or 60 mins after now
      const readyMeeting = meetings.find(m => {
        if (m.status !== 'SCHEDULED' || !m.meet_link || dismissedIds.includes(m.id)) return false
        const schedTime = new Date(m.scheduled_at).getTime()
        const diffMins = (schedTime - now) / 60000
        return diffMins <= 15 && diffMins >= -60
      })

      if (readyMeeting) {
        setActiveAlert(readyMeeting)
      } else {
        setActiveAlert(null)
      }
    }

    checkMeetings()
    const interval = setInterval(checkMeetings, 15000) // Check every 15s
    return () => clearInterval(interval)
  }, [meetings, dismissedIds])

  const dismiss = (id: string) => {
    setDismissedIds(prev => [...prev, id])
    setActiveAlert(null)
  }

  const handleStartMeeting = (meetingId: string) => {
    // We only set the loading state here.
    // The actual bot dispatch happens reliably in the Server Action at /join to prevent duplicate bots!
    setStartingId(meetingId)
  }

  const handleEndMeeting = async (meetingId: string) => {
    if (!confirm('Are you ready to end this meeting and trigger AI transcript processing?')) return
    setEndingId(meetingId)
    try {
      const res = await fetch(`/api/meetings/${meetingId}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ Meeting ended! AI Chief of Staff is now syncing the transcript and generating decisions.')
        router.refresh()
        window.location.reload()
      } else {
        alert('Failed to end meeting: ' + data.error)
      }
    } catch (err: any) {
      alert('Error ending meeting: ' + err.message)
    } finally {
      setEndingId(null)
    }
  }

  if (!mounted) return null

  const readyMeetings = meetings?.filter(m => m.status === 'SCHEDULED' && m.meet_link) || []
  const activeMeetings = meetings?.filter(m => m.status === 'ACTIVE') || []

  return (
    <>
      {/* 🟢 Persistent Top Banner for ACTIVE / LIVE Meetings */}
      {activeMeetings.length > 0 && (
        <div className="space-y-3 mb-6">
          {activeMeetings.map(meeting => (
            <div 
              key={meeting.id}
              className="p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md bg-gradient-to-r from-green-600/15 via-emerald-600/10 to-teal-600/10 border-green-500/40 animate-pulse"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-green-600 text-white shadow-sm">
                  <Video className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-green-500 text-white font-mono shadow-2xs">
                      ● LIVE IN PROGRESS
                    </span>
                    <span className="text-xs text-muted-foreground font-medium" suppressHydrationWarning>
                      Started at {new Date(meeting.started_at || meeting.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-foreground mt-0.5">
                    {meeting.title || 'Untitled Meeting'}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                {meeting.meet_link && (
                  <a href={meeting.meet_link} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="rounded-xl border-green-500/30 hover:bg-green-500/10 text-foreground gap-1.5 font-medium">
                      <ExternalLink className="w-3.5 h-3.5 text-green-500" />
                      Re-join Call
                    </Button>
                  </a>
                )}
                <Button 
                  size="sm" 
                  onClick={() => handleEndMeeting(meeting.id)}
                  disabled={endingId === meeting.id}
                  className="bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs font-semibold gap-2 px-4"
                >
                  {endingId === meeting.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Ending & Syncing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      End Meeting & Process AI
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 🔵 Persistent Top Banner for SCHEDULED Meetings */}
      {readyMeetings.length > 0 && (
        <div className="space-y-3 mb-6">
          {readyMeetings.map(meeting => {
            const schedDate = new Date(meeting.scheduled_at)
            const isImminent = (schedDate.getTime() - Date.now()) / 60000 <= 15
            return (
              <div 
                key={meeting.id}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm transition-all ${
                  isImminent 
                    ? 'bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10 border-blue-500/30' 
                    : 'bg-card border-border/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2.5 rounded-xl ${isImminent ? 'bg-blue-600 text-white shadow-xs' : 'bg-primary/10 text-primary'}`}>
                    {isImminent ? <BellRing className="w-5 h-5 animate-bounce" /> : <Clock className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                        {isImminent ? 'Ready To Start' : 'Scheduled'}
                      </span>
                      <span className="text-xs text-muted-foreground" suppressHydrationWarning>
                        {schedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({schedDate.toLocaleDateString()})
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-foreground mt-0.5">
                      {meeting.title || 'Untitled Meeting'}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <Link href={`/meetings/${meeting.id}/join`} onClick={() => handleStartMeeting(meeting.id)}>
                    <Button size="sm" disabled={startingId === meeting.id} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs font-semibold gap-2 px-5">
                      {startingId === meeting.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
                      {startingId === meeting.id ? 'Starting...' : 'Start Meeting Now'}
                      {startingId !== meeting.id && <ArrowRight className="w-4 h-4" />}
                    </Button>
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pop-up Modal when Scheduled Time is Reached */}
      {activeAlert && activeMeetings.length === 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="max-w-md w-full border-blue-500/40 shadow-2xl overflow-hidden bg-background animate-in zoom-in-95 duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center relative">
              <button 
                onClick={() => dismiss(activeAlert.id)} 
                className="absolute right-4 top-4 text-white/80 hover:text-white rounded-full p-1 hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-3 backdrop-blur-md shadow-inner">
                <BellRing className="w-8 h-8 text-white animate-bounce" />
              </div>
              <span className="bg-white/20 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-white/30 inline-block mb-2">
                Scheduled Time Reached
              </span>
              <h2 className="text-xl font-display font-bold">{activeAlert.title}</h2>
            </div>

            <div className="p-6 space-y-6 text-center">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your scheduled meeting is ready to start! When you enter the meeting, your AI Chief of Staff bot will automatically join alongside you and sync with Google Calendar.
              </p>

              <div className="bg-muted/40 p-3 rounded-xl border border-border/60 flex items-center justify-center gap-2 text-xs font-medium text-foreground">
                <Clock className="w-4 h-4 text-blue-500 shrink-0" />
                <span suppressHydrationWarning>Scheduled for: {new Date(activeAlert.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Link href={`/meetings/${activeAlert.id}/join`} onClick={() => handleStartMeeting(activeAlert.id)} className="w-full">
                  <Button disabled={startingId === activeAlert.id} className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shadow-md rounded-xl gap-2">
                    {startingId === activeAlert.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Video className="w-5 h-5" />}
                    {startingId === activeAlert.id ? 'Starting...' : 'Start Meeting & Dispatch Bot'}
                    {startingId !== activeAlert.id && <ArrowRight className="w-5 h-5" />}
                  </Button>
                </Link>
                <Button variant="ghost" onClick={() => dismiss(activeAlert.id)} className="w-full text-xs text-muted-foreground">
                  Snooze / Dismiss for now
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  )
}
