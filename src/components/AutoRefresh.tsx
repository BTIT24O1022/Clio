'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export function AutoRefresh({ shouldRefresh }: { shouldRefresh: boolean }) {
  const router = useRouter()

  useEffect(() => {
    if (!shouldRefresh) return
    const interval = setInterval(() => {
      router.refresh()
    }, 3000)

    return () => clearInterval(interval)
  }, [shouldRefresh, router])

  return null
}
