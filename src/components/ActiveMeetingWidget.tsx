'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, Radio } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function ActiveMeetingWidget({ meetingId }: { meetingId: string }) {
  const router = useRouter()
  const [status, setStatus] = useState('Meeting is currently active...')

  useEffect(() => {
    // Poll the auto-poll route every 30 seconds
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/meetings/${meetingId}/auto-poll`, {
          method: 'POST'
        })
        const data = await res.json()

        if (data.status === 'completed') {
          setStatus('Transcript found! Triggering AI...')
          clearInterval(interval)
          // The backend already triggered AI or we can do it here, we let it refresh.
          router.refresh()
        }
      } catch (err) {
        console.error('Error auto-polling:', err)
      }
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [meetingId, router])

  return (
    <Card className="border-red-200 bg-red-50/50 mb-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4">
        <span className="flex h-3 w-3 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
        </span>
      </div>
      <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4">
        <div className="p-4 bg-red-100 rounded-full">
          <Radio className="w-8 h-8 text-red-600 animate-pulse" />
        </div>
        <div>
          <h3 className="font-bold text-lg text-red-900">Active Meeting</h3>
          <p className="text-sm text-red-700 mt-1 max-w-md mx-auto">
            {status}
            <br/><br/>
            Leave this page open. We are automatically scanning Google Drive in the background. As soon as the meeting ends and the transcript is generated, we will grab it and start processing!
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm font-medium text-red-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Polling Google Drive every 30s...</span>
        </div>
      </CardContent>
    </Card>
  )
}
