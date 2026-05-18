import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingCart,
  Dumbbell,
  Droplets,
  MoreHorizontal,
  ArrowLeft,
  Plus,
  ChevronDown,
  ChevronRight,
  Trash2,
  ExternalLink,
  Circle,
  CheckCircle2,
  Loader,
  X,
} from 'lucide-react'
import { useZoneStore } from '../store/zoneStore'
import { haptics } from '../utils/haptics'
import { CATEGORY_CONFIGS } from '../types'
import type { ZoneCategory, BucketItem, ItemStatus, CategoryConfig } from '../types'

// ─── Category icon map ─────────────────────────────────────────────────────────
const CATEGORY_ICONS: Record<ZoneCategory, typeof ShoppingCart> = {
  groceries: ShoppingCart,
  workout: Dumbbell,
  skincare: Droplets,
  other: MoreHorizontal,
}

// ─── Category Card ─────────────────────────────────────────────────────────────
function CategoryCard({
  config,
  items,
  onPress,
}: {
  config: CategoryConfig
  items: BucketItem[]
  onPress: () => void
}) {
  const Icon = CATEGORY_ICONS[config.id]
  const doneCount = items.filter((i) => i.status === 'done').length
  const totalCount = items.length
  const preview =
    totalCount === 0
      ? 'Nothing yet'
      : `${doneCount}/${totalCount} done`

  return (
    <motion.button
      className="rounded-2xl p-4 flex flex-col items-start text-left relative overflow-hidden"
      style={{
        background: 'rgba(22,34,50,0.8)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.1)',
        minHeight: 160,
      }}
      whileTap={{ scale: 0.97 }}
      onTap={onPress}
    >
      {/* Ghost icon background */}
      <div
        className="absolute bottom-2 right-2 pointer-events-none"
        style={{ opacity: 0.08 }}
      >
        <Icon size={72} color={config.color} />
      </div>

      {/* Badge */}
      <div
        className="flex items-center justify-center rounded-xl mb-3"
        style={{
          width: 36,
          height: 36,
          background: config.bgColor,
        }}
      >
        <Icon size={18} color={config.color} />
      </div>

      {/* Subtitle */}
      <p
        className="text-xs font-bold uppercase tracking-widest mb-1"
        style={{ color: config.color, letterSpacing: '0.12em' }}
      >
        {config.subtitle}
      </p>

      {/* Name */}
      <p className="text-base font-bold text-white mb-1">{config.label}</p>

      {/* Preview */}
      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
        {preview}
      </p>
    </motion.button>
  )
}

// ─── Status icon ───────────────────────────────────────────────────────────────
function StatusIcon({ status, color }: { status: ItemStatus; color: string }) {
  if (status === 'done') return <CheckCircle2 size={20} color={color} />
  if (status === 'inprogress') return <Loader size={20} color="#F39C12" />
  return <Circle size={20} color="rgba(255,255,255,0.3)" strokeWidth={1.5} />
}

// ─── Item Row ──────────────────────────────────────────────────────────────────
function ItemRow({
  item,
  color,
  onCycleStatus,
  onDelete,
}: {
  item: BucketItem
  color: string
  onCycleStatus: (status: ItemStatus) => void
  onDelete: () => void
}) {
  const nextStatus: Record<ItemStatus, ItemStatus> = {
    todo: 'inprogress',
    inprogress: 'done',
    done: 'todo',
  }

  function openYouTube() {
    if (!item.youtubeUrl) return
    window.open(item.youtubeUrl, '_blank', 'noopener')
  }

  return (
    <motion.div
      layout
      className="flex items-start gap-3 px-4 py-3 rounded-xl"
      style={{
        background: 'rgba(22,34,50,0.6)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <motion.button
        whileTap={{ scale: 0.85 }}
        onTap={() => { haptics.light(); onCycleStatus(nextStatus[item.status]) }}
        className="flex-shrink-0 mt-0.5"
      >
        <StatusIcon status={item.status} color={color} />
      </motion.button>

      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium"
          style={{
            color: item.status === 'done' ? 'rgba(255,255,255,0.35)' : '#fff',
            textDecoration: item.status === 'done' ? 'line-through' : 'none',
          }}
        >
          {item.title}
        </p>
        {item.description && (
          <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {item.description}
          </p>
        )}
        {item.youtubeUrl && (
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={openYouTube}
            className="flex items-center gap-1 mt-1.5 text-xs"
            style={{ color: '#FF0000' }}
          >
            <ExternalLink size={11} />
            Watch on YouTube
          </motion.button>
        )}
      </div>

      <motion.button
        whileTap={{ scale: 0.9 }}
        onTap={() => { haptics.medium(); onDelete() }}
        className="flex-shrink-0 mt-0.5"
      >
        <Trash2 size={16} color="rgba(255,255,255,0.25)" />
      </motion.button>
    </motion.div>
  )
}

// ─── Zone Section ──────────────────────────────────────────────────────────────
function ZoneSection({
  title,
  items,
  color,
  onCycleStatus,
  onDelete,
  defaultOpen = true,
}: {
  title: string
  items: BucketItem[]
  color: string
  onCycleStatus: (id: string, status: ItemStatus) => void
  onDelete: (id: string) => void
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="mb-2">
      <motion.button
        className="flex items-center gap-2 w-full py-2"
        onTap={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.98 }}
      >
        {open ? <ChevronDown size={14} color="rgba(255,255,255,0.4)" /> : <ChevronRight size={14} color="rgba(255,255,255,0.4)" />}
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.4)' }}>
          {title}
        </span>
        <span
          className="ml-1 rounded-full px-1.5 py-0.5 text-xs"
          style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)' }}
        >
          {items.length}
        </span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-2 pb-2">
              {items.length === 0 ? (
                <p className="text-xs px-1 py-2" style={{ color: 'rgba(255,255,255,0.25)' }}>Nothing here</p>
              ) : (
                items.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    color={color}
                    onCycleStatus={(s) => onCycleStatus(item.id, s)}
                    onDelete={() => onDelete(item.id)}
                  />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Add Item Sheet ────────────────────────────────────────────────────────────
function AddItemSheet({
  category,
  onClose,
  onAdd,
}: {
  category: ZoneCategory
  onClose: () => void
  onAdd: (title: string, desc: string, url: string) => void
}) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [url, setUrl] = useState('')
  const config = CATEGORY_CONFIGS.find((c) => c.id === category)!

  function submit() {
    if (!title.trim()) return
    onAdd(title.trim(), desc.trim(), url.trim())
    haptics.success()
    onClose()
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.55)' }}
        onClick={onClose}
      />
      <motion.div
        className="relative z-10 rounded-t-3xl flex flex-col"
        style={{
          background: 'rgba(22,34,50,0.97)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderBottom: 'none',
          paddingBottom: 'env(safe-area-inset-bottom, 24px)',
        }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="rounded-full" style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.2)' }} />
        </div>
        <div className="flex items-center justify-between px-6 py-4">
          <p className="text-base font-bold text-white">Add to {config.label}</p>
          <motion.button whileTap={{ scale: 0.9 }} onTap={onClose}>
            <X size={20} color="rgba(255,255,255,0.5)" />
          </motion.button>
        </div>

        <div className="px-6 flex flex-col gap-4 pb-4">
          {/* Title */}
          <div>
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Title *</p>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Item title..."
              autoFocus
              className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-white/30"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </div>

          {/* Description */}
          <div>
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Description</p>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Optional notes..."
              rows={2}
              className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 resize-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
          </div>

          {/* YouTube URL */}
          <div>
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>YouTube URL</p>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              type="url"
              className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-white/30"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={submit}
            className="w-full py-4 rounded-2xl text-sm font-bold text-white"
            style={{
              background: 'linear-gradient(135deg, #5B9BD5, #48C9B0)',
              opacity: title.trim() ? 1 : 0.5,
            }}
          >
            Add Item
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Detail View ───────────────────────────────────────────────────────────────
function CategoryDetail({
  category,
  onBack,
}: {
  category: ZoneCategory
  onBack: () => void
}) {
  const config = CATEGORY_CONFIGS.find((c) => c.id === category)!
  const Icon = CATEGORY_ICONS[category]
  const { getByCategory, addItem, setStatus, deleteItem } = useZoneStore()
  const items = getByCategory(category)
  const [showAdd, setShowAdd] = useState(false)

  const todoItems = items.filter((i) => i.status === 'todo')
  const inProgressItems = items.filter((i) => i.status === 'inprogress')
  const doneItems = items.filter((i) => i.status === 'done')

  function handleAdd(title: string, description: string, youtubeUrl: string) {
    addItem({ category, title, description: description || undefined, youtubeUrl: youtubeUrl || undefined, status: 'todo' })
  }

  return (
    <motion.div
      className="flex flex-col h-full"
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 300 }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 pt-4 pb-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
      >
        <motion.button
          whileTap={{ scale: 0.9 }}
          onTap={onBack}
          className="flex items-center gap-1"
          style={{ color: '#5B9BD5' }}
        >
          <ArrowLeft size={20} />
          <span className="text-sm font-medium">Back</span>
        </motion.button>
        <div className="flex-1 flex items-center gap-2">
          <Icon size={18} color={config.color} />
          <span className="text-base font-bold text-white">{config.label}</span>
        </div>
      </div>

      {/* Sections */}
      <div
        className="flex-1 scroll-container px-4"
        style={{ paddingBottom: 'var(--tab-bar-total, 96px)' }}
      >
        <ZoneSection
          title="To Do"
          items={todoItems}
          color={config.color}
          onCycleStatus={setStatus}
          onDelete={deleteItem}
          defaultOpen
        />
        <ZoneSection
          title="In Progress"
          items={inProgressItems}
          color={config.color}
          onCycleStatus={setStatus}
          onDelete={deleteItem}
          defaultOpen
        />
        <ZoneSection
          title="Done"
          items={doneItems}
          color={config.color}
          onCycleStatus={setStatus}
          onDelete={deleteItem}
          defaultOpen={false}
        />
      </div>

      {/* FAB */}
      <motion.button
        className="fixed right-6 flex items-center justify-center rounded-full shadow-2xl"
        style={{
          bottom: 'calc(var(--tab-bar-total, 96px) + 16px)',
          width: 56,
          height: 56,
          background: `linear-gradient(135deg, ${config.color}, ${config.color}cc)`,
          boxShadow: `0 4px 20px ${config.color}50`,
        }}
        whileTap={{ scale: 0.92 }}
        onTap={() => setShowAdd(true)}
      >
        <Plus size={24} color="#fff" />
      </motion.button>

      <AnimatePresence>
        {showAdd && (
          <AddItemSheet
            category={category}
            onClose={() => setShowAdd(false)}
            onAdd={handleAdd}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Your Zone Tab ─────────────────────────────────────────────────────────────
export function YourZoneTab() {
  const [selected, setSelected] = useState<ZoneCategory | null>(null)
  const { getByCategory } = useZoneStore()

  return (
    <div className="h-full">
      <AnimatePresence mode="wait">
        {selected ? (
          <CategoryDetail
            key="detail"
            category={selected}
            onBack={() => setSelected(null)}
          />
        ) : (
          <motion.div
            key="grid"
            className="flex flex-col h-full"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {/* Header */}
            <div
              className="px-4 pt-4 pb-2"
              style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
            >
              <h1 className="text-2xl font-bold text-white">Your Zone</h1>
              <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
                Organize your essentials
              </p>
            </div>

            {/* 2×2 Grid */}
            <div
              className="flex-1 scroll-container px-4 pb-4"
              style={{ paddingBottom: 'var(--tab-bar-total, 96px)' }}
            >
              <div className="grid grid-cols-2 gap-3 mt-2">
                {CATEGORY_CONFIGS.map((config) => (
                  <CategoryCard
                    key={config.id}
                    config={config}
                    items={getByCategory(config.id)}
                    onPress={() => setSelected(config.id)}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
