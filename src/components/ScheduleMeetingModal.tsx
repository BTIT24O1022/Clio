'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CalendarPlus, Loader2, Video, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function ScheduleMeetingModal({ roomId, roomName }: { roomId: string, roomName?: string }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState(`Follow-up: ${roomName || 'Project Sync'}`)
  const [description, setDescription] = useState('')
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    d.setHours(10, 0, 0, 0)
    return d.toISOString().slice(0, 16)
  })
  const [meetLink, setMeetLink] = useState('')
  const [generateBrief, setGenerateBrief] = useState(true)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/meetings/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          title,
          description,
          scheduledAt: new Date(scheduledAt).toISOString(),
          meetLink: meetLink.trim() || undefined,
          generateBrief
        })
      })

      const data = await res.json()
      if (data.success) {
        setOpen(false)
        router.refresh()
        if (data.gcalStatus === 'not_connected') {
          alert('Meeting scheduled successfully!\n\nNote: Google Calendar integration is not connected in Settings, so no invite was created in Google Calendar.')
        } else if (data.gcalStatus === 'error') {
          alert(`Meeting scheduled successfully!\n\nNote: Google Calendar sync failed: ${data.gcalError}`)
        }
      } else {
        alert('Failed to schedule meeting: ' + data.error)
      }
    } catch {
      alert('An error occurred while scheduling.')
    } finally {
      setLoading(false)
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="bg-primary hover:bg-primary/90 shadow-sm flex items-center gap-2">
        <CalendarPlus className="w-4 h-4" />
        Schedule Meeting
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-background rounded-lg shadow-xl max-w-md w-full border p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b pb-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-primary" />
            Schedule New Meeting
          </h2>
          <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground text-sm font-semibold">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Meeting Title</Label>
            <Input 
              id="title" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              required 
              placeholder="e.g. Weekly Cadence & Risk Review" 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduledAt">Date & Time</Label>
            <Input 
              id="scheduledAt" 
              type="datetime-local" 
              value={scheduledAt} 
              onChange={e => setScheduledAt(e.target.value)} 
              required 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="meetLink">Google Meet Link (Optional)</Label>
            <div className="relative">
              <Video className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
              <Input 
                id="meetLink" 
                value={meetLink} 
                onChange={e => setMeetLink(e.target.value)} 
                placeholder="https://meet.google.com/abc-defg-hij" 
                className="pl-9"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Leave blank if you have Google Calendar connected; we'll auto-generate a Meet link for you!
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Agenda / Notes (Optional)</Label>
            <Textarea 
              id="description" 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              rows={2} 
              placeholder="Key focus areas for this session..." 
            />
          </div>

          <div className="flex items-center space-x-2 pt-2 border-t">
            <input 
              type="checkbox" 
              id="generateBrief" 
              checked={generateBrief} 
              onChange={e => setGenerateBrief(e.target.checked)} 
              className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
            />
            <Label htmlFor="generateBrief" className="text-xs font-medium cursor-pointer flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 inline" />
              Auto-generate AI Preparation Brief for this meeting
            </Label>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Scheduling...' : 'Schedule Meeting'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
