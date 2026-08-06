'use client'

import { useRouter } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useEffect, useState } from 'react'

export function OrgSwitcher({ memberships, activeOrgId }: { memberships: any[], activeOrgId: string }) {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const handleOrgChange = (newOrgId: string | null) => {
    if (!newOrgId) return;
    document.cookie = `activeOrgId=${newOrgId}; path=/; max-age=31536000` // 1 year
    router.refresh()
  }

  if (!memberships || memberships.length === 0) return null

  return (
    <div className="px-4 py-3 border-b">
      <Select value={activeOrgId} onValueChange={handleOrgChange}>
        <SelectTrigger className="w-full bg-gray-50 border-gray-200 shadow-sm h-9">
          <SelectValue placeholder="Select Organization" />
        </SelectTrigger>
        <SelectContent>
          {memberships.map((m) => (
            <SelectItem key={m.organizations.id} value={m.organizations.id}>
              {m.organizations.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
