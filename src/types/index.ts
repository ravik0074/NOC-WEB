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
  notes?: string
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
  completedAt?: string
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
  sortOrder?: number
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

// ─── Zone Category Config (matches iOS NOCTheme.categoryColor exactly) ────────

export interface CategoryConfig {
  id: ZoneCategory
  label: string
  subtitle: string
  color: string
  bgColor: string
  icon: string
}

export const CATEGORY_CONFIGS: CategoryConfig[] = [
  {
    id: 'groceries',
    label: 'Groceries',
    subtitle: 'Essentials',
    color: '#52BE80',
    bgColor: 'rgba(82,190,128,0.15)',
    icon: 'cart',
  },
  {
    id: 'workout',
    label: 'Workout',
    subtitle: 'Performance',
    color: '#FF6B6B',
    bgColor: 'rgba(255,107,107,0.15)',
    icon: 'dumbbell',
  },
  {
    id: 'skincare',
    label: 'Skincare',
    subtitle: 'Wellness',
    color: '#C39BD3',
    bgColor: 'rgba(195,155,211,0.15)',
    icon: 'droplets',
  },
  {
    id: 'other',
    label: 'Other',
    subtitle: 'Assorted',
    color: '#85929E',
    bgColor: 'rgba(133,146,158,0.15)',
    icon: 'more',
  },
]

// ─── Quote Color Presets ──────────────────────────────────────────────────────

export const QUOTE_COLORS = [
  '#1B2E4A',  // navy
  '#0A3A3A',  // teal
  '#2D1B4E',  // purple
  '#0D1B2A',  // midnight
  '#1C2833',  // slate
  '#1A3A2A',  // forest
  '#3A1A2A',  // rose
  '#3A2A0A',  // amber
]
