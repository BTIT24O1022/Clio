'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CheckSquare, Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react'

export interface TaskItem {
  id: string
  title?: string
  description?: string
  status?: string
  priority?: string
  assignee?: string
  meeting_id?: string
  roomName?: string
  meetingTitle?: string
  meetingSummary?: string
}

export interface MeetingItem {
  id: string
  title: string
  room_id?: string
  roomName?: string
}

export function TaskBoardClient({ 
  initialTasks, 
  meetings 
}: { 
  initialTasks: TaskItem[]
  meetings: MeetingItem[] 
}) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [formTitle, setFormTitle] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formStatus, setFormStatus] = useState('TODO')
  const [formPriority, setFormPriority] = useState('MEDIUM')
  const [formAssignee, setFormAssignee] = useState('')
  const [formMeetingId, setFormMeetingId] = useState(meetings[0]?.id || '')

  const resetForm = () => {
    setFormTitle('')
    setFormDesc('')
    setFormStatus('TODO')
    setFormPriority('MEDIUM')
    setFormAssignee('')
    setFormMeetingId(meetings[0]?.id || '')
  }

  const handleOpenAdd = () => {
    resetForm()
    setShowAddModal(true)
  }

  const handleOpenEdit = (t: TaskItem) => {
    setEditingTaskId(t.id)
    setFormTitle(t.title || t.description || '')
    setFormDesc(t.description || '')
    setFormStatus(t.status || 'TODO')
    setFormPriority(t.priority || 'MEDIUM')
    setFormAssignee(t.assignee || '')
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim() && !formDesc.trim()) return
    setIsSubmitting(true)

    try {
      const selectedMeeting = meetings.find(m => m.id === formMeetingId)
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle,
          description: formDesc,
          status: formStatus,
          priority: formPriority,
          assignee: formAssignee,
          meeting_id: formMeetingId || null
        })
      })
      const data = await res.json()
      if (data.success && data.task) {
        const newTask: TaskItem = {
          ...data.task,
          assignee: formAssignee || 'Unassigned',
          roomName: selectedMeeting?.roomName || 'Unknown Project',
          meetingTitle: selectedMeeting?.title || 'Manual Entry'
        }
        setTasks([newTask, ...tasks])
        setShowAddModal(false)
        resetForm()
      } else {
        alert('Failed to create task: ' + (data.error || 'Unknown error'))
      }
    } catch {
      alert('Network error creating task')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUpdateTask = async (id: string, overrides?: Partial<TaskItem>) => {
    setLoadingId(id)
    const t = tasks.find(item => item.id === id)
    if (!t) return

    const updatedTitle = overrides?.title !== undefined ? overrides.title : formTitle
    const updatedDesc = overrides?.description !== undefined ? overrides.description : formDesc
    const updatedStatus = overrides?.status !== undefined ? overrides.status : formStatus
    const updatedPriority = overrides?.priority !== undefined ? overrides.priority : formPriority
    const updatedAssignee = overrides?.assignee !== undefined ? overrides.assignee : formAssignee

    try {
      const res = await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          title: updatedTitle,
          description: updatedDesc,
          status: updatedStatus,
          priority: updatedPriority,
          assignee: updatedAssignee
        })
      })
      const data = await res.json()
      if (data.success && data.task) {
        setTasks(tasks.map(item => item.id === id ? {
          ...item,
          title: updatedTitle,
          description: updatedDesc,
          status: updatedStatus,
          priority: updatedPriority,
          assignee: updatedAssignee || 'Unassigned'
        } : item))
        setEditingTaskId(null)
      } else {
        alert('Failed to update task: ' + (data.error || 'Unknown error'))
      }
    } catch {
      alert('Network error updating task')
    } finally {
      setLoadingId(null)
    }
  }

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return
    setLoadingId(id)
    try {
      const res = await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setTasks(tasks.filter(item => item.id !== id))
      } else {
        alert('Failed to delete task: ' + (data.error || 'Unknown error'))
      }
    } catch {
      alert('Network error deleting task')
    } finally {
      setLoadingId(null)
    }
  }

  const openTasks = tasks.filter(t => t.status !== 'DONE' && t.status !== 'Completed' && t.status !== 'COMPLETED')
  const completedTasks = tasks.filter(t => t.status === 'DONE' || t.status === 'Completed' || t.status === 'COMPLETED')

  const renderTaskCard = (task: TaskItem) => {
    const isEditing = editingTaskId === task.id
    const isLoading = loadingId === task.id

    if (isEditing) {
      return (
        <Card key={task.id} className="border-blue-300 bg-white shadow-md p-4 space-y-3">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-bold text-sm text-blue-900">Edit Task</span>
            <Button size="sm" variant="ghost" onClick={() => setEditingTaskId(null)}>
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
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-500">Status</label>
                <select value={formStatus} onChange={e => setFormStatus(e.target.value)} className="w-full h-8 text-xs border rounded px-2 bg-white">
                  <option value="TODO">TODO</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="DONE">DONE</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-500">Priority</label>
                <select value={formPriority} onChange={e => setFormPriority(e.target.value)} className="w-full h-8 text-xs border rounded px-2 bg-white">
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-500">Assignee</label>
                <Input value={formAssignee} onChange={e => setFormAssignee(e.target.value)} placeholder="Name" className="h-8 text-xs" />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button size="sm" variant="outline" onClick={() => setEditingTaskId(null)}>Cancel</Button>
            <Button size="sm" onClick={() => handleUpdateTask(task.id)} disabled={isLoading || (!formTitle && !formDesc)} className="bg-blue-600 hover:bg-blue-700 text-white">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
            </Button>
          </div>
        </Card>
      )
    }

    return (
      <Card key={task.id} className="border-blue-100 bg-blue-50/30 shadow-sm hover:shadow-md transition-all relative group">
        <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
          <CardTitle className="text-base text-gray-900 pr-16">{task.title || task.description}</CardTitle>
          <div className="absolute top-3 right-3 flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
            <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(task)} className="h-7 w-7 p-0 text-blue-700 hover:bg-blue-100">
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handleDeleteTask(task.id)} disabled={isLoading} className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-100">
              {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {task.description && task.title && task.description !== task.title && (
            <p className="text-xs text-muted-foreground mb-2">{task.description}</p>
          )}
          {task.meetingSummary && (
            <div className="bg-white/90 p-2.5 rounded-md border border-blue-200/60 my-2 text-xs text-slate-700 shadow-2xs">
              <span className="font-semibold text-blue-800 block mb-1 flex items-center gap-1">
                ✨ Meeting Executive Summary:
              </span>
              <p className="italic leading-relaxed">{task.meetingSummary}</p>
            </div>
          )}
          <div className="flex flex-col space-y-1 text-sm text-gray-600 mt-3 border-t border-blue-100/60 pt-2">
            <div className="flex items-center justify-between text-xs">
              <span><strong>Assignee:</strong> {task.assignee || 'Unassigned'}</span>
              <span className={`px-1.5 py-0.5 rounded font-bold text-[10px] uppercase ${task.priority === 'HIGH' || task.priority === 'High' ? 'bg-rose-100 text-rose-800' : 'bg-gray-100 text-gray-800'}`}>
                {task.priority || 'MEDIUM'} PRIORITY
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
              <span className="truncate max-w-[200px]"><strong>Project:</strong> {task.roomName}</span>
              <select 
                value={task.status === 'Completed' || task.status === 'COMPLETED' ? 'DONE' : task.status || 'TODO'}
                onChange={e => handleUpdateTask(task.id, { status: e.target.value })}
                disabled={isLoading}
                className="text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200 rounded px-1.5 py-0.5 uppercase cursor-pointer hover:bg-blue-200"
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <CheckSquare className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Global Task Board</h1>
            <p className="text-xs text-muted-foreground">Manage action items and tasks synced in real-time with AI Chief of Staff</p>
          </div>
        </div>
        <Button onClick={handleOpenAdd} className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add New Task
        </Button>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <Card className="w-full max-w-lg bg-white shadow-xl border-blue-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-blue-950 flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" /> Create Action Item / Task
              </h3>
              <Button size="sm" variant="ghost" onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Task Title *</label>
                <Input required value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="e.g., Implement OAuth login flow" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Description / Notes</label>
                <Input value={formDesc} onChange={e => setFormDesc(e.target.value)} placeholder="Optional extra details" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Status</label>
                  <select value={formStatus} onChange={e => setFormStatus(e.target.value)} className="w-full h-10 text-sm border rounded-md px-3 bg-white">
                    <option value="TODO">TODO</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="DONE">DONE</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Priority</label>
                  <select value={formPriority} onChange={e => setFormPriority(e.target.value)} className="w-full h-10 text-sm border rounded-md px-3 bg-white">
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Assignee Name</label>
                  <Input value={formAssignee} onChange={e => setFormAssignee(e.target.value)} placeholder="e.g. Sarah Patel" />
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
              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting || !formTitle} className="bg-blue-600 hover:bg-blue-700 text-white">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
                  Create Task
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center justify-between">
            <span>Pending Tasks ({openTasks.length})</span>
            <span className="text-xs font-normal text-gray-500">Live DB Sync</span>
          </h2>
          <div className="space-y-4">
            {openTasks.length === 0 ? (
              <p className="text-sm text-gray-500 italic bg-white p-6 rounded-lg border text-center">No pending tasks found. Click "Add New Task" to create one!</p>
            ) : (
              openTasks.map(task => renderTaskCard(task))
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center justify-between">
            <span>Completed Tasks ({completedTasks.length})</span>
            <span className="text-xs font-normal text-gray-500">History</span>
          </h2>
          <div className="space-y-4">
            {completedTasks.length === 0 ? (
              <p className="text-sm text-gray-500 italic bg-white p-6 rounded-lg border text-center">No completed tasks yet.</p>
            ) : (
              completedTasks.slice(0, 15).map(task => renderTaskCard(task))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
