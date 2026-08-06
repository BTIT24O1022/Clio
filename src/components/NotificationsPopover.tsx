'use client'

import { useState, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'

export function NotificationsPopover() {
  const [mounted, setMounted] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const fetchNotifications = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('status', 'UNREAD')
        .order('created_at', { ascending: false })
      
      if (data) {
        setNotifications(data)
      }
    }

    fetchNotifications()

    // Optionally set up realtime subscription here for instant updates
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications'
        },
        (payload) => {
          setNotifications((prev) => [payload.new, ...prev])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  const markAsRead = async (id: string) => {
    await supabase.from('notifications').update({ status: 'READ' }).eq('id', id)
    setNotifications((prev) => prev.filter(n => n.id !== id))
  }

  if (!mounted) {
    return (
      <button className="relative inline-flex items-center justify-center rounded-md hover:bg-gray-100 h-9 w-9 transition-colors text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-200">
        <Bell className="w-5 h-5" />
      </button>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={
        <button className="relative inline-flex items-center justify-center rounded-md hover:bg-gray-100 h-9 w-9 transition-colors text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-200">
          <Bell className="w-5 h-5" />
          {notifications.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          )}
        </button>
      } />
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4 border-b font-semibold text-sm flex justify-between items-center">
          <span>Notifications</span>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{notifications.length}</span>
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-500">
              You have no unread notifications.
            </div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="p-4 border-b last:border-0 hover:bg-gray-50 flex items-start gap-3 transition-colors">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {n.type === 'MEETING_PROPOSED' ? 'Meeting Proposed' : 'Notification'}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {n.payload?.room_name && `Project: ${n.payload.room_name}`}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="h-auto p-0 mt-2 text-xs text-blue-600"
                    onClick={() => {
                      markAsRead(n.id)
                      setOpen(false)
                    }}
                  >
                    Mark as read
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
