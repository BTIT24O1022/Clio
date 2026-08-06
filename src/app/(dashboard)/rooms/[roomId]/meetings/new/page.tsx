'use client'

import { useState, useEffect, use } from 'react'
import { uploadMeeting } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft, UploadCloud } from 'lucide-react'

export default function NewMeetingPage({ params }: { params: Promise<{ roomId: string }> }) {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [dateValue, setDateValue] = useState('')

  useEffect(() => {
    setDateValue(new Date().toISOString().slice(0, 16))
  }, [])
  
  const unwrappedParams = use(params)
  const roomId = unwrappedParams.roomId

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    formData.append('roomId', roomId)
    const result = await uploadMeeting(formData)
    
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <Link href={`/rooms/${roomId}`} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Workspace
      </Link>

      <Card className="shadow-lg border-0">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight flex items-center">
            <UploadCloud className="w-6 h-6 mr-2 text-primary" />
            Upload Meeting Transcript
          </CardTitle>
          <CardDescription>
            Paste your meeting transcript below. The AI agent will automatically extract tasks, decisions, and risks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Meeting Title <span className="text-red-500">*</span></Label>
                <Input id="title" name="title" placeholder="E.g., Q3 Planning Sync" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Meeting Date <span className="text-red-500">*</span></Label>
                <Input id="date" name="date" type="datetime-local" required value={dateValue} onChange={e => setDateValue(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description / Agenda (Optional)</Label>
              <Textarea 
                id="description" 
                name="description" 
                placeholder="Brief summary or context for this meeting..." 
                rows={2}
                className="bg-muted/30 text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="transcript">Raw Transcript (Text) <span className="text-red-500">*</span></Label>
              <Textarea 
                id="transcript" 
                name="transcript" 
                placeholder="Speaker 1: Hi everyone, let's get started...&#10;Speaker 2: Sounds good." 
                className="min-h-[300px] font-mono text-sm bg-muted/30"
                required
              />
            </div>

            {error && <div className="text-sm text-red-500 font-medium p-3 bg-red-50 rounded-md">{error}</div>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Uploading & Processing...' : 'Save and Process Transcript'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
