'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CalendarClock, Check, X, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function SchedulerApprovalWidget({ job }: { job: any }) {
  const [loading, setLoading] = useState(false)
  const [formattedTime, setFormattedTime] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Only format the date on the client to avoid server/client locale mismatch
    setFormattedTime(new Date(job.proposed_time).toLocaleString())
  }, [job.proposed_time])

  const handleAction = async (action: 'APPROVE' | 'REJECT') => {
    try {
      setLoading(true)
      const res = await fetch('/api/scheduler/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id, action })
      })
      const data = await res.json()
      if (data.success) {
        router.refresh()
      } else {
        alert('Failed: ' + data.error)
      }
    } catch {
      alert('An error occurred.')
    } finally {
      setLoading(false)
    }
  }

  if (!job) return null

  return (
    <Card className="mb-8 border-orange-200 bg-orange-50/50">
      <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center">
          <div className="p-3 bg-orange-100 rounded-full mr-4 shrink-0">
            <CalendarClock className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h3 className="font-semibold text-orange-900">Pending Meeting Approval</h3>
            <p className="text-sm text-orange-700 mt-1">
              The AI has proposed the next meeting for{' '}
              <span className="font-bold">
                {formattedTime ?? '...'}
              </span>{' '}
              based on project cadence.
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <Button 
            onClick={() => handleAction('REJECT')} 
            disabled={loading} 
            variant="outline" 
            className="border-orange-200 text-orange-700 hover:bg-orange-100 hover:text-orange-900"
          >
            <X className="w-4 h-4 mr-2" />
            Reject
          </Button>
          <Button 
            onClick={() => handleAction('APPROVE')} 
            disabled={loading}
            className="bg-orange-600 hover:bg-orange-700 text-white"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
            Approve & Schedule
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
