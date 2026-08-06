'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Loader2, Sparkles, Send } from 'lucide-react'

export function AskChiefOfStaff({ roomId }: { roomId: string }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const askQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return

    setLoading(true)
    setAnswer(null)

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, question })
      })
      const data = await res.json()

      if (data.success) {
        setAnswer(data.answer)
      } else {
        setAnswer('Sorry, I encountered an error searching my memory: ' + data.error)
      }
    } catch {
      setAnswer('Sorry, a network error occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-indigo-200 bg-indigo-50/30 overflow-hidden shadow-sm">
      <CardHeader className="pb-3 bg-indigo-50/50 border-b border-indigo-100">
        <CardTitle className="text-lg flex items-center text-indigo-900">
          <Sparkles className="w-5 h-5 mr-2 text-indigo-600" />
          Ask Chief of Staff
        </CardTitle>
        <p className="text-xs text-indigo-700/80 mt-1">
          Search the entire semantic history of this project using AI.
        </p>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        
        {answer && (
          <div className="bg-white p-4 rounded-lg border border-indigo-100 text-sm text-gray-800 shadow-sm leading-relaxed whitespace-pre-wrap">
            {answer}
          </div>
        )}

        <form onSubmit={askQuestion} className="relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-indigo-400" />
          </div>
          <Input 
            id={`cos-input-${roomId}`}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What did Sarah say about AWS migration last week?" 
            className="pl-9 pr-12 h-11 border-indigo-200 focus-visible:ring-indigo-500 bg-white"
            disabled={loading}
          />
          <Button 
            type="submit" 
            size="sm" 
            disabled={loading || !question.trim()}
            className="absolute right-1 top-1 bottom-1 h-9 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
