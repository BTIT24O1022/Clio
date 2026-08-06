'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Edit3, Loader2, Check } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog'

interface EditMeetingButtonProps {
  meeting: {
    id: string
    title?: string
    description?: string
    status?: string
  }
  variant?: 'icon' | 'button' | 'outline'
  className?: string
}

export function EditMeetingButton({ meeting, variant = 'button', className }: EditMeetingButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(meeting.title || '')
  const [description, setDescription] = useState(meeting.description || '')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)
    setSuccess(false)

    try {
      const res = await fetch(`/api/meetings/${meeting.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
        }),
      })

      const data = await res.json()
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to update meeting')
      }

      setSuccess(true)
      router.refresh()
      setTimeout(() => {
        setOpen(false)
        setSuccess(false)
      }, 500)
    } catch (err: any) {
      console.error('Failed to edit meeting:', err)
      setError(err.message || 'An error occurred while saving')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val)
      if (val) {
        setTitle(meeting.title || '')
        setDescription(meeting.description || '')
        setError(null)
        setSuccess(false)
      }
    }}>
      <DialogTrigger
        id={`edit-trigger-${meeting.id}`}
        title="Edit meeting details"
        className={cn(
          variant === 'icon'
            ? "p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors inline-flex items-center justify-center"
            : variant === 'outline'
            ? cn(buttonVariants({ variant: 'outline', size: 'sm' }), "rounded-xl border-border hover:bg-sidebar-accent text-xs gap-1.5 cursor-pointer")
            : cn(buttonVariants({ variant: 'secondary', size: 'sm' }), "rounded-xl text-xs gap-1.5 shadow-2xs cursor-pointer"),
          className
        )}
      >
        <Edit3 className={variant === 'icon' ? "w-4 h-4" : "w-3.5 h-3.5"} />
        {variant === 'icon' ? null : variant === 'outline' ? 'Edit' : 'Edit Details'}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md bg-card border-border shadow-2xl rounded-3xl p-6">
        <form onSubmit={handleSave}>
          <DialogHeader className="space-y-2">
            <DialogTitle className="font-display text-xl font-bold text-foreground">
              Edit Meeting Details
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              You can update the meeting title and description at any time, even after it is completed or scheduled. Changes sync across all timeline views and Google Calendar.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-5">
            {error && (
              <div className="p-3 text-xs bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded-xl">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="meeting-title" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Meeting Title
              </Label>
              <Input
                id="meeting-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q4 Architecture & Roadmap Review"
                className="rounded-xl border-border bg-background focus:border-primary/50 text-sm py-5"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="meeting-description" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Description / Notes
              </Label>
              <Textarea
                id="meeting-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add agenda, context, or meeting notes..."
                rows={4}
                className="rounded-xl border-border bg-background focus:border-primary/50 text-sm resize-none"
              />
            </div>
          </div>

          <DialogFooter className="flex items-center justify-end gap-2 border-t border-border/50 pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={isSaving}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || !title.trim()}
              className="rounded-xl bg-primary text-primary-foreground gap-1.5 shadow-sm font-semibold"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                </>
              ) : success ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Saved!
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
