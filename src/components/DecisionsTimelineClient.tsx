'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Scale, AlertTriangle, Lightbulb, Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react'
import { MeetingItem } from '@/components/TaskBoardClient'

export interface DecisionRiskItem {
  id: string
  type: 'DECISION' | 'RISK'
  title?: string
  description?: string
  rationale?: string
  severity?: string
  status?: string
  meeting_id?: string
  roomName?: string
  meetingTitle?: string
  meetingSummary?: string
  created_at?: string
}

export function DecisionsTimelineClient({
  initialItems,
  meetings
}: {
  initialItems: DecisionRiskItem[]
  meetings: MeetingItem[]
}) {
  const [items, setItems] = useState<DecisionRiskItem[]>(initialItems)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [formType, setFormType] = useState<'DECISION' | 'RISK'>('DECISION')
  const [formTitle, setFormTitle] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formRationale, setFormRationale] = useState('')
  const [formSeverity, setFormSeverity] = useState('MEDIUM')
  const [formStatus, setFormStatus] = useState('ACTIVE')
  const [formMeetingId, setFormMeetingId] = useState(meetings[0]?.id || '')

  const resetForm = () => {
    setFormType('DECISION')
    setFormTitle('')
    setFormDesc('')
    setFormRationale('')
    setFormSeverity('MEDIUM')
    setFormStatus('ACTIVE')
    setFormMeetingId(meetings[0]?.id || '')
  }

  const handleOpenAdd = () => {
    resetForm()
    setShowAddModal(true)
  }

  const handleOpenEdit = (item: DecisionRiskItem) => {
    setEditingItemId(item.id)
    setFormType(item.type)
    setFormTitle(item.title || item.description || '')
    setFormDesc(item.description || '')
    setFormRationale(item.rationale || '')
    setFormSeverity(item.severity || 'MEDIUM')
    setFormStatus(item.status || (item.type === 'RISK' ? 'OPEN' : 'ACTIVE'))
  }

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim() && !formDesc.trim()) return
    setIsSubmitting(true)

    try {
      const selectedMeeting = meetings.find(m => m.id === formMeetingId)
      const res = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: formType,
          title: formTitle,
          description: formDesc,
          rationale: formRationale,
          severity: formSeverity,
          status: formStatus,
          meeting_id: formMeetingId || null
        })
      })
      const data = await res.json()
      if (data.success && data.item) {
        const newItem: DecisionRiskItem = {
          ...data.item,
          type: formType,
          roomName: selectedMeeting?.roomName || 'Unknown Project',
          meetingTitle: selectedMeeting?.title || 'Manual Entry',
          created_at: new Date().toISOString()
        }
        setItems([newItem, ...items])
        setShowAddModal(false)
        resetForm()
      } else {
        alert('Failed to create record: ' + (data.error || 'Unknown error'))
      }
    } catch {
      alert('Network error creating record')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUpdateItem = async (id: string, itemType: 'DECISION' | 'RISK') => {
    setLoadingId(id)
    try {
      const res = await fetch('/api/decisions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          type: itemType,
          title: formTitle,
          description: formDesc,
          rationale: formRationale,
          severity: formSeverity,
          status: formStatus
        })
      })
      const data = await res.json()
      if (data.success && data.item) {
        setItems(items.map(item => item.id === id ? {
          ...item,
          title: formTitle,
          description: formDesc,
          rationale: formRationale,
          severity: formSeverity,
          status: formStatus
        } : item))
        setEditingItemId(null)
      } else {
        alert('Failed to update record: ' + (data.error || 'Unknown error'))
      }
    } catch {
      alert('Network error updating record')
    } finally {
      setLoadingId(null)
    }
  }

  const handleDeleteItem = async (id: string, itemType: 'DECISION' | 'RISK') => {
    if (!confirm('Are you sure you want to remove this record?')) return
    setLoadingId(id)
    try {
      const res = await fetch(`/api/decisions?id=${id}&type=${itemType}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setItems(items.filter(item => item.id !== id))
      } else {
        alert('Failed to delete record: ' + (data.error || 'Unknown error'))
      }
    } catch {
      alert('Network error deleting record')
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Scale className="w-8 h-8 text-indigo-600" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Decisions & Risks Timeline</h1>
            <p className="text-xs text-muted-foreground">Strategic decisions and risk registry synced in real-time with AI Chief of Staff</p>
          </div>
        </div>
        <Button onClick={handleOpenAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Decision or Risk
        </Button>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <Card className="w-full max-w-lg bg-white shadow-xl border-indigo-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-indigo-950 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" /> Log Decision or Risk
              </h3>
              <Button size="sm" variant="ghost" onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <form onSubmit={handleCreateItem} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Record Type *</label>
                  <select value={formType} onChange={e => setFormType(e.target.value as any)} className="w-full h-10 text-sm border rounded-md px-3 bg-white font-semibold text-indigo-900">
                    <option value="DECISION">💡 Strategic Decision</option>
                    <option value="RISK">⚠️ Project Risk / Blocker</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Project / Meeting</label>
                  <select value={formMeetingId} onChange={e => setFormMeetingId(e.target.value)} className="w-full h-10 text-sm border rounded-md px-3 bg-white truncate">
                    <option value="">-- General / Global --</option>
                    {meetings.map(m => (
                      <option key={m.id} value={m.id}>{m.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Title *</label>
                <Input required value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder={formType === 'DECISION' ? "e.g., Adopt Postgres for vector storage" : "e.g., Potential delay in vendor API credentials"} />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Description / Details</label>
                <Input value={formDesc} onChange={e => setFormDesc(e.target.value)} placeholder="Full context and background" />
              </div>
              {formType === 'DECISION' ? (
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Rationale / Why?</label>
                  <Input value={formRationale} onChange={e => setFormRationale(e.target.value)} placeholder="Why was this decision made?" />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1">Severity</label>
                    <select value={formSeverity} onChange={e => setFormSeverity(e.target.value)} className="w-full h-10 text-sm border rounded-md px-3 bg-white">
                      <option value="HIGH">HIGH SEVERITY</option>
                      <option value="MEDIUM">MEDIUM SEVERITY</option>
                      <option value="LOW">LOW SEVERITY</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1">Status</label>
                    <select value={formStatus} onChange={e => setFormStatus(e.target.value)} className="w-full h-10 text-sm border rounded-md px-3 bg-white">
                      <option value="OPEN">OPEN</option>
                      <option value="MITIGATED">MITIGATED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                </div>
              )}
              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting || !formTitle} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
                  Save Record
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
        {items.length === 0 ? (
          <p className="text-center text-gray-500 italic relative z-10 bg-white p-8 rounded-xl border shadow-xs max-w-md mx-auto">No decisions or risks recorded yet. Click "Add Decision or Risk" above!</p>
        ) : (
          items.map((item) => {
            const isEditing = editingItemId === item.id
            const isLoading = loadingId === item.id

            if (isEditing) {
              return (
                <div key={item.id} className="relative z-10 my-4 max-w-xl mx-auto">
                  <Card className="border-indigo-300 bg-white shadow-lg p-5 space-y-3">
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-bold text-sm text-indigo-900">Edit {item.type}</span>
                      <Button size="sm" variant="ghost" onClick={() => setEditingItemId(null)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[11px] font-bold uppercase text-gray-500">Title</label>
                        <Input value={formTitle} onChange={e => setFormTitle(e.target.value)} className="h-8 text-sm" />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold uppercase text-gray-500">Description</label>
                        <Input value={formDesc} onChange={e => setFormDesc(e.target.value)} className="h-8 text-sm" />
                      </div>
                      {item.type === 'DECISION' ? (
                        <div>
                          <label className="text-[11px] font-bold uppercase text-gray-500">Rationale</label>
                          <Input value={formRationale} onChange={e => setFormRationale(e.target.value)} className="h-8 text-sm" />
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold uppercase text-gray-500">Severity</label>
                            <select value={formSeverity} onChange={e => setFormSeverity(e.target.value)} className="w-full h-8 text-xs border rounded px-2 bg-white">
                              <option value="HIGH">HIGH</option>
                              <option value="MEDIUM">MEDIUM</option>
                              <option value="LOW">LOW</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[11px] font-bold uppercase text-gray-500">Status</label>
                            <select value={formStatus} onChange={e => setFormStatus(e.target.value)} className="w-full h-8 text-xs border rounded px-2 bg-white">
                              <option value="OPEN">OPEN</option>
                              <option value="MITIGATED">MITIGATED</option>
                              <option value="CLOSED">CLOSED</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end space-x-2 pt-2 border-t">
                      <Button size="sm" variant="outline" onClick={() => setEditingItemId(null)}>Cancel</Button>
                      <Button size="sm" onClick={() => handleUpdateItem(item.id, item.type)} disabled={isLoading || !formTitle} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                      </Button>
                    </div>
                  </Card>
                </div>
              )
            }

            return (
              <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-md z-10 ${item.type === 'DECISION' ? 'bg-indigo-600 text-white' : 'bg-rose-500 text-white'}`}>
                  {item.type === 'DECISION' ? <Lightbulb className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-xl border shadow-sm hover:shadow-md transition-all bg-white relative group/card">
                  <div className="absolute top-3 right-3 flex items-center space-x-1 opacity-80 group-hover/card:opacity-100 transition-opacity">
                    <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(item)} className="h-7 w-7 p-0 text-indigo-700 hover:bg-indigo-50">
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteItem(item.id, item.type)} disabled={isLoading} className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-50">
                      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </Button>
                  </div>

                  <div className="flex items-center justify-between space-x-2 mb-1 pr-16">
                    <div className="font-bold text-slate-900 text-base">{item.title || item.description}</div>
                  </div>
                  <div className="text-xs text-slate-400 mb-2 font-medium">
                    {item.created_at ? new Date(item.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently logged'}
                  </div>
                  <div className="text-sm text-slate-600 mb-3 leading-relaxed">
                    {item.type === 'DECISION' ? (item.rationale || item.description) : item.description}
                  </div>
                  {item.meetingSummary && (
                    <div className="bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-100 mt-2 mb-3 text-xs text-slate-700 shadow-2xs">
                      <span className="font-semibold text-indigo-700 block mb-1 flex items-center gap-1">
                        ✨ Meeting Executive Summary:
                      </span>
                      <p className="italic leading-relaxed">{item.meetingSummary}</p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 mt-2">
                    <span className="text-indigo-950 font-bold">{item.roomName}</span>
                    <span>•</span>
                    <span className="text-slate-600">{item.meetingTitle}</span>
                    {item.severity && (
                      <>
                        <span>•</span>
                        <span className={`px-1.5 py-0.5 rounded uppercase font-bold text-[10px] ${item.severity === 'HIGH' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                          {item.severity} Risk
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          }))}
      </div>
    </div>
  )
}
