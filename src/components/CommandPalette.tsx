'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Video, CheckSquare, Lightbulb, AlertTriangle } from 'lucide-react'
import { useDebounce } from 'use-debounce'

export function CommandPalette() {
  const [mounted, setMounted] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [debouncedQuery] = useDebounce(query, 300)
  const [results, setResults] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  React.useEffect(() => {
    async function fetchResults() {
      if (debouncedQuery.length < 2) {
        setResults([])
        return
      }
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
        const data = await res.json()
        setResults(data.results || [])
      } catch (err) {
        console.error('Search error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [debouncedQuery])

  const meetings = results.filter(r => r.type === 'MEETING')
  const tasks = results.filter(r => r.type === 'TASK')
  const decisions = results.filter(r => r.type === 'DECISION')
  const risks = results.filter(r => r.type === 'RISK')

  const onSelect = (url: string) => {
    setOpen(false)
    router.push(url)
  }

  if (!mounted) {
    return (
      <button 
        className="hidden md:flex items-center space-x-2 border rounded-md px-3 py-1.5 text-sm text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors w-64 mr-4"
      >
        <span className="flex-1 text-left">Search anything...</span>
        <kbd className="hidden sm:inline-block bg-white border px-1.5 py-0.5 rounded text-[10px] font-semibold text-gray-500 shadow-sm">
          ⌘K
        </kbd>
      </button>
    )
  }

  return (
    <>
      <button 
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center space-x-2 border rounded-md px-3 py-1.5 text-sm text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors w-64 mr-4"
      >
        <span className="flex-1 text-left">Search anything...</span>
        <kbd className="hidden sm:inline-block bg-white border px-1.5 py-0.5 rounded text-[10px] font-semibold text-gray-500 shadow-sm">
          ⌘K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} commandProps={{ shouldFilter: false }}>
        <CommandInput 
          placeholder="Search meetings, tasks, decisions..." 
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {loading && <CommandEmpty>Searching...</CommandEmpty>}
          {!loading && results.length === 0 && query.length >= 2 && (
            <CommandEmpty>No results found.</CommandEmpty>
          )}
          {!loading && results.length === 0 && query.length < 2 && (
            <CommandEmpty>Type at least 2 characters to search.</CommandEmpty>
          )}

          {meetings.length > 0 && (
            <CommandGroup heading="Meetings">
              {meetings.map(m => (
                <CommandItem key={m.id} onSelect={() => onSelect(m.url)} className="flex items-center p-2">
                  <Video className="w-4 h-4 mr-2 text-indigo-500" />
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-900">{m.title}</span>
                    <span className="text-xs text-gray-500">{m.subtitle}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {tasks.length > 0 && (
            <CommandGroup heading="Tasks">
              {tasks.map(t => (
                <CommandItem key={t.id} onSelect={() => onSelect(t.url)} className="flex items-center p-2">
                  <CheckSquare className="w-4 h-4 mr-2 text-blue-500" />
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-900 line-clamp-1">{t.title}</span>
                    <span className="text-xs text-gray-500">{t.subtitle}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {decisions.length > 0 && (
            <CommandGroup heading="Decisions">
              {decisions.map(d => (
                <CommandItem key={d.id} onSelect={() => onSelect(d.url)} className="flex items-center p-2">
                  <Lightbulb className="w-4 h-4 mr-2 text-yellow-500" />
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-900 line-clamp-1">{d.title}</span>
                    <span className="text-xs text-gray-500">{d.subtitle}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {risks.length > 0 && (
            <CommandGroup heading="Risks">
              {risks.map(r => (
                <CommandItem key={r.id} onSelect={() => onSelect(r.url)} className="flex items-center p-2">
                  <AlertTriangle className="w-4 h-4 mr-2 text-rose-500" />
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-900 line-clamp-1">{r.title}</span>
                    <span className="text-xs text-gray-500">{r.subtitle}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}
