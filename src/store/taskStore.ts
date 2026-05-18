import { create } from 'zustand'
import localforage from 'localforage'
import type { TaskItem, Priority } from '../types'

const STORAGE_KEY = 'noc_tasks'

function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

function getSection(task: TaskItem): 'today' | 'backlog' | 'upcoming' {
  const today = todayStr()
  if (task.dueDate) {
    if (task.dueDate <= today) return 'today'
    return 'upcoming'
  }
  const created = task.createdAt.split('T')[0]
  if (created < today) return 'backlog'
  return 'today'
}

interface TaskStore {
  tasks: TaskItem[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addTask: (title: string, dueDate?: string) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  setPriority: (id: string, priority: Priority) => void
  setDueDate: (id: string, dueDate: string | undefined) => void
  moveToToday: (id: string) => void
  reorderTasks: (fromId: string, toId: string) => void
  getTodayTasks: () => TaskItem[]
  getBacklogTasks: () => TaskItem[]
  getUpcomingTasks: () => TaskItem[]
  getCompletedTasks: () => TaskItem[]
}

function persist(tasks: TaskItem[]) {
  localforage.setItem(STORAGE_KEY, tasks).catch(console.error)
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  hydrated: false,

  hydrate: async () => {
    try {
      const stored = await localforage.getItem<TaskItem[]>(STORAGE_KEY)
      set({ tasks: stored ?? [], hydrated: true })
    } catch {
      set({ hydrated: true })
    }
  },

  addTask: (title, dueDate) => {
    const task: TaskItem = {
      id: crypto.randomUUID(),
      title: title.trim(),
      completed: false,
      priority: 'low',
      createdAt: new Date().toISOString(),
      dueDate,
    }
    const tasks = [task, ...get().tasks]
    set({ tasks })
    persist(tasks)
  },

  toggleTask: (id) => {
    const tasks = get().tasks.map((t) =>
      t.id === id
        ? {
            ...t,
            completed: !t.completed,
            completedAt: !t.completed ? new Date().toISOString() : undefined,
          }
        : t
    )
    set({ tasks })
    persist(tasks)
  },

  deleteTask: (id) => {
    const tasks = get().tasks.filter((t) => t.id !== id)
    set({ tasks })
    persist(tasks)
  },

  setPriority: (id, priority) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, priority } : t
    )
    set({ tasks })
    persist(tasks)
  },

  setDueDate: (id, dueDate) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, dueDate } : t
    )
    set({ tasks })
    persist(tasks)
  },

  moveToToday: (id) => {
    const today = todayStr()
    const tasks = get().tasks.map((t) =>
      t.id === id
        ? { ...t, dueDate: today, createdAt: new Date().toISOString() }
        : t
    )
    set({ tasks })
    persist(tasks)
  },

  reorderTasks: (fromId, toId) => {
    const tasks = [...get().tasks]
    const fromIdx = tasks.findIndex((t) => t.id === fromId)
    const toIdx = tasks.findIndex((t) => t.id === toId)
    if (fromIdx === -1 || toIdx === -1) return
    const [moved] = tasks.splice(fromIdx, 1)
    tasks.splice(toIdx, 0, moved)
    set({ tasks })
    persist(tasks)
  },

  getTodayTasks: () => {
    return get()
      .tasks.filter((t) => !t.completed && getSection(t) === 'today')
      .sort((a, b) => {
        const pOrder = { high: 0, medium: 1, low: 2 }
        return pOrder[a.priority] - pOrder[b.priority]
      })
  },

  getBacklogTasks: () => {
    return get()
      .tasks.filter((t) => !t.completed && getSection(t) === 'backlog')
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  },

  getUpcomingTasks: () => {
    return get()
      .tasks.filter((t) => !t.completed && getSection(t) === 'upcoming')
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
  },

  getCompletedTasks: () => {
    return get()
      .tasks.filter((t) => t.completed)
      .sort(
        (a, b) =>
          new Date(b.completedAt ?? b.createdAt).getTime() -
          new Date(a.completedAt ?? a.createdAt).getTime()
      )
  },
}))
