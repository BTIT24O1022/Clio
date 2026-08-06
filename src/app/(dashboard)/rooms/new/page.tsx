'use client'

import { useState } from 'react'
import { createRoom } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NewRoomPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await createRoom(formData)
    
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Dashboard
      </Link>

      <Card className="shadow-lg border-0">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">Create a New Room</CardTitle>
          <CardDescription>
            Rooms are dedicated workspaces for specific projects or recurring meetings. 
            They hold unique AI instructions to guide transcript processing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Room Name <span className="text-red-500">*</span></Label>
              <Input id="name" name="name" placeholder="E.g., Project Phoenix Syncs" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" placeholder="Weekly sync for the engineering team" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal">Primary Goal</Label>
              <Input id="goal" name="goal" placeholder="Launch the new platform by Q3" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ai_instruction">Custom AI Instructions</Label>
              <Textarea 
                id="ai_instruction" 
                name="ai_instruction" 
                placeholder="Always extract frontend vs backend tasks separately. Highlight any security concerns." 
                className="min-h-[100px]"
              />
              <p className="text-xs text-muted-foreground">
                These instructions will be injected into the system prompt when AI processes meetings in this room.
              </p>
            </div>

            {error && <div className="text-sm text-red-500 font-medium">{error}</div>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating...' : 'Create Room'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
