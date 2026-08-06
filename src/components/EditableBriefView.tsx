'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Lightbulb, ListTodo, AlertTriangle, CheckCircle2, Users, Edit3, Save, X, Plus, Trash2, CheckCircle, Clock } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function EditableBriefView({ brief }: { brief: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState(() => JSON.parse(JSON.stringify(brief.content || {})))
  const router = useRouter()

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/briefs/${brief.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      })
      const data = await res.json()
      if (data.success) {
        setIsEditing(false)
        router.refresh()
      } else {
        alert('Failed to save brief: ' + data.error)
      }
    } catch {
      alert('An error occurred while saving.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setContent(JSON.parse(JSON.stringify(brief.content || {})))
    setIsEditing(false)
  }

  // Helper for array updates
  const updateAgendaItem = (index: number, val: string) => {
    const updated = [...(content.suggestedAgenda || [])]
    updated[index] = val
    setContent({ ...content, suggestedAgenda: updated })
  }

  const addAgendaItem = () => {
    setContent({ ...content, suggestedAgenda: [...(content.suggestedAgenda || []), 'New Agenda Topic'] })
  }

  const removeAgendaItem = (index: number) => {
    const updated = [...(content.suggestedAgenda || [])]
    updated.splice(index, 1)
    setContent({ ...content, suggestedAgenda: updated })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/30 p-4 rounded-lg border">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold">Latest Brief</h2>
          {brief.is_edited && (
            <span className="bg-indigo-100 text-indigo-800 text-xs px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1 border border-indigo-200">
              <CheckCircle className="w-3 h-3" />
              Edited by User
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1" />
            Generated {new Date(brief.generated_at).toLocaleString()}
          </span>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} size="sm" variant="outline" className="gap-1.5 border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-medium">
              <Edit3 className="w-3.5 h-3.5" />
              Customize Brief for Bot
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button onClick={handleCancel} size="sm" variant="ghost" disabled={loading} className="gap-1">
                <X className="w-3.5 h-3.5" />
                Cancel
              </Button>
              <Button onClick={handleSave} size="sm" disabled={loading} className="gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white">
                <Save className="w-3.5 h-3.5" />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="grid gap-6 md:grid-cols-2 animate-in fade-in duration-200">
          <Card className="md:col-span-2 border-indigo-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center text-indigo-900">
                <Lightbulb className="w-5 h-5 mr-2 text-indigo-600" />
                Executive Summary (Editable)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea 
                value={content.executiveSummary || ''} 
                onChange={e => setContent({ ...content, executiveSummary: e.target.value })}
                rows={4}
                className="text-sm font-medium leading-relaxed bg-white"
              />
            </CardContent>
          </Card>

          <Card className="border-indigo-200 shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center">
                <ListTodo className="w-5 h-5 mr-2 text-primary" />
                Suggested Agenda
              </CardTitle>
              <Button size="sm" variant="ghost" onClick={addAgendaItem} className="h-7 text-xs text-primary font-semibold gap-1">
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {content.suggestedAgenda?.map((item: string, i: number) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">{i + 1}</span>
                    <Input 
                      value={item} 
                      onChange={e => updateAgendaItem(i, e.target.value)} 
                      className="h-8 text-sm bg-white"
                    />
                    <Button size="icon" variant="ghost" onClick={() => removeAgendaItem(i)} className="h-8 w-8 text-red-500 hover:bg-red-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-indigo-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
                Open Risks & Blockers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {content.openRisks?.map((risk: any, i: number) => (
                  <div key={i} className="bg-red-50/50 p-3 rounded border border-red-100 space-y-2">
                    <Input 
                      value={risk.title || ''} 
                      onChange={e => {
                        const updated = [...(content.openRisks || [])]
                        updated[i] = { ...risk, title: e.target.value }
                        setContent({ ...content, openRisks: updated })
                      }}
                      placeholder="Risk Title"
                      className="h-8 text-sm font-semibold bg-white"
                    />
                    <Input 
                      value={risk.mitigationIdea || ''} 
                      onChange={e => {
                        const updated = [...(content.openRisks || [])]
                        updated[i] = { ...risk, mitigationIdea: e.target.value }
                        setContent({ ...content, openRisks: updated })
                      }}
                      placeholder="Mitigation Idea"
                      className="h-8 text-xs bg-white text-red-800"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Read-Only Display */
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="md:col-span-2 border-indigo-100 bg-indigo-50/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center text-indigo-900">
                <Lightbulb className="w-5 h-5 mr-2 text-indigo-600" />
                Executive Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-indigo-800 leading-relaxed text-sm whitespace-pre-wrap">
                {brief.content.executiveSummary}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <ListTodo className="w-5 h-5 mr-2 text-primary" />
                Suggested Agenda
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {brief.content.suggestedAgenda?.map((item: string, i: number) => (
                  <li key={i} className="flex items-start text-sm">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold mr-2 mt-0.5 shrink-0">{i + 1}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
                Open Risks & Blockers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {brief.content.openRisks?.map((risk: any, i: number) => (
                  <li key={i} className="text-sm bg-red-50 text-red-900 p-2.5 rounded border border-red-100">
                    <p className="font-semibold">{risk.title}</p>
                    <p className="text-xs text-red-700 mt-1">Idea: {risk.mitigationIdea}</p>
                  </li>
                ))}
                {(!brief.content.openRisks || brief.content.openRisks.length === 0) && (
                  <p className="text-sm text-muted-foreground">No active risks detected.</p>
                )}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-emerald-500" />
                Pending Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {brief.content.pendingTasks?.map((task: any, i: number) => (
                  <li key={i} className="flex flex-col text-sm border-l-2 border-emerald-500 pl-3 py-1 bg-emerald-50/30 rounded-r">
                    <span className="font-medium">{task.title}</span>
                    <span className="text-xs text-muted-foreground">Assignee: {task.assignee}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Users className="w-5 h-5 mr-2 text-orange-500" />
                Participant Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {brief.content.participantUpdates?.map((update: any, i: number) => (
                  <li key={i} className="text-sm bg-orange-50/30 p-2.5 rounded border border-orange-100">
                    <p className="font-semibold text-orange-900">{update.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{update.context}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
