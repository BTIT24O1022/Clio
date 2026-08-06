'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CloudDownload, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function SyncTranscriptWidget({ meetingId }: { meetingId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSync = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/meetings/${meetingId}/sync-transcript`, {
        method: 'POST'
      })
      const data = await res.json()
      
      if (res.ok) {
        // Automatically trigger brief generation
        await fetch(`/api/ai/process`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ meetingId: meetingId })
        }).catch(console.error)

        router.refresh()
      } else {
        alert('Sync failed: ' + data.error)
      }
    } catch {
      alert('An error occurred during sync.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-indigo-200 bg-indigo-50/50 mb-6">
      <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4">
        <div className="p-4 bg-indigo-100 rounded-full">
          <CloudDownload className="w-8 h-8 text-indigo-600" />
        </div>
        <div>
          <h3 className="font-bold text-lg text-indigo-900">Sync Transcript from Google Drive</h3>
          <p className="text-sm text-indigo-700 mt-1 max-w-md mx-auto">
            If this meeting was recorded with Google Meet, we can automatically pull the transcript document from your Google Drive.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Button 
            onClick={handleSync} 
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CloudDownload className="w-4 h-4 mr-2" />}
            {loading ? 'Searching Drive...' : 'Sync Now'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
