import { create } from 'zustand'
import localforage from 'localforage'
import type { VisionTile } from '../types'

const STORAGE_KEY = 'noc_vision'

function persist(tiles: VisionTile[]) {
  localforage.setItem(STORAGE_KEY, tiles).catch(console.error)
}

interface VisionStore {
  tiles: VisionTile[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addImageTile: (base64: string, aspectRatio: number) => void
  addQuoteTile: (text: string, color: string) => void
  deleteTile: (id: string) => void
}

export const useVisionStore = create<VisionStore>((set, get) => ({
  tiles: [],
  hydrated: false,

  hydrate: async () => {
    try {
      const stored = await localforage.getItem<VisionTile[]>(STORAGE_KEY)
      set({ tiles: stored ?? [], hydrated: true })
    } catch {
      set({ hydrated: true })
    }
  },

  addImageTile: (imageBase64, imageAspectRatio) => {
    const tile: VisionTile = {
      id: crypto.randomUUID(),
      type: 'image',
      imageBase64,
      imageAspectRatio,
      createdAt: new Date().toISOString(),
    }
    const tiles = [tile, ...get().tiles]
    set({ tiles })
    persist(tiles)
  },

  addQuoteTile: (quoteText, quoteColor) => {
    const tile: VisionTile = {
      id: crypto.randomUUID(),
      type: 'quote',
      quoteText,
      quoteColor,
      createdAt: new Date().toISOString(),
    }
    const tiles = [tile, ...get().tiles]
    set({ tiles })
    persist(tiles)
  },

  deleteTile: (id) => {
    const tiles = get().tiles.filter((t) => t.id !== id)
    set({ tiles })
    persist(tiles)
  },
}))
