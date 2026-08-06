'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function GenerateBriefButton({ roomId }: { roomId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const generateBrief = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/ai/prepare-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId })
      })
      const data = await res.json()
      if (data.success) {
        router.refresh()
      } else {
        alert('Failed to generate brief: ' + data.error)
      }
    } catch {
      alert('An error occurred while generating the brief.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={generateBrief} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white">
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
      {loading ? 'Analyzing Project Memory...' : 'Prepare Next Meeting'}
    </Button>
  )
}
