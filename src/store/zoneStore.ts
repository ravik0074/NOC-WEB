import { create } from 'zustand'
import localforage from 'localforage'
import type { BucketItem, ZoneCategory, ItemStatus } from '../types'

const STORAGE_KEY = 'noc_zone'

function persist(items: BucketItem[]) {
  localforage.setItem(STORAGE_KEY, items).catch(console.error)
}

interface ZoneStore {
  items: BucketItem[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addItem: (item: Omit<BucketItem, 'id' | 'createdAt'>) => void
  deleteItem: (id: string) => void
  setStatus: (id: string, status: ItemStatus) => void
  updateItem: (id: string, updates: Partial<BucketItem>) => void
  getByCategory: (category: ZoneCategory) => BucketItem[]
}

export const useZoneStore = create<ZoneStore>((set, get) => ({
  items: [],
  hydrated: false,

  hydrate: async () => {
    try {
      const stored = await localforage.getItem<BucketItem[]>(STORAGE_KEY)
      set({ items: stored ?? [], hydrated: true })
    } catch {
      set({ hydrated: true })
    }
  },

  addItem: (item) => {
    const newItem: BucketItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const items = [newItem, ...get().items]
    set({ items })
    persist(items)
  },

  deleteItem: (id) => {
    const items = get().items.filter((i) => i.id !== id)
    set({ items })
    persist(items)
  },

  setStatus: (id, status) => {
    const items = get().items.map((i) =>
      i.id === id ? { ...i, status } : i
    )
    set({ items })
    persist(items)
  },

  updateItem: (id, updates) => {
    const items = get().items.map((i) =>
      i.id === id ? { ...i, ...updates } : i
    )
    set({ items })
    persist(items)
  },

  getByCategory: (category) => {
    return get().items.filter((i) => i.category === category)
  },
}))
