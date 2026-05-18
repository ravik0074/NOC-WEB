// ─── Task Types ───────────────────────────────────────────────────────────────

export type Priority = 'low' | 'medium' | 'high'

export interface TaskItem {
  id: string
  title: string
  completed: boolean
  priority: Priority
  createdAt: string       // ISO date string
  dueDate?: string        // ISO date string (YYYY-MM-DD)
  completedAt?: string    // ISO date string
  section?: 'today' | 'backlog' | 'upcoming'
}

// ─── Zone / Bucket Types ──────────────────────────────────────────────────────

export type ZoneCategory = 'groceries' | 'workout' | 'skincare' | 'other'
export type ItemStatus = 'todo' | 'inprogress' | 'done'

export interface BucketItem {
  id: string
  category: ZoneCategory
  title: string
  description?: string
  youtubeUrl?: string
  status: ItemStatus
  createdAt: string
}

// ─── Vision Board Types ───────────────────────────────────────────────────────

export type VisionTileType = 'image' | 'quote'

export interface VisionTile {
  id: string
  type: VisionTileType
  // image tiles
  imageBase64?: string
  imageAspectRatio?: number
  // quote tiles
  quoteText?: string
  quoteColor?: string
  createdAt: string
}

// ─── Tab Types ────────────────────────────────────────────────────────────────

export type TabId = 'todos' | 'zone' | 'vision'

// ─── Voice Capture Types ──────────────────────────────────────────────────────

export type VoiceDestination = 'task' | 'groceries' | 'workout' | 'vision-quote'

export interface VoiceResult {
  text: string
  destination: VoiceDestination
  cleaned: string
}

// ─── Zone Category Config ─────────────────────────────────────────────────────

export interface CategoryConfig {
  id: ZoneCategory
  label: string
  subtitle: string
  color: string
  bgColor: string
}

export const CATEGORY_CONFIGS: CategoryConfig[] = [
  {
    id: 'groceries',
    label: 'Groceries',
    subtitle: 'Essentials',
    color: '#48C9B0',
    bgColor: 'rgba(72,201,176,0.12)',
  },
  {
    id: 'workout',
    label: 'Workout',
    subtitle: 'Performance',
    color: '#5B9BD5',
    bgColor: 'rgba(91,155,213,0.12)',
  },
  {
    id: 'skincare',
    label: 'Skincare',
    subtitle: 'Wellness',
    color: '#F39C12',
    bgColor: 'rgba(243,156,18,0.12)',
  },
  {
    id: 'other',
    label: 'Other',
    subtitle: 'Assorted',
    color: '#9B59B6',
    bgColor: 'rgba(155,89,182,0.12)',
  },
]

// ─── Quote Color Presets ──────────────────────────────────────────────────────

export const QUOTE_COLORS = [
  '#1B2E4A',
  '#162232',
  '#0D1B2A',
  '#2C3E50',
  '#1A3A2A',
  '#2A1A3A',
  '#3A2A1A',
  '#1A2A3A',
]
