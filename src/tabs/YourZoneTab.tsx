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
  ExternalLink,
  Circle,
  CheckCircle2,
  Loader2,
  X,
  Play,
} from 'lucide-react'
import { useZoneStore } from '../store/zoneStore'
import { haptics } from '../utils/haptics'
import { CATEGORY_CONFIGS } from '../types'
import type { ZoneCategory, BucketItem, ItemStatus, CategoryConfig } from '../types'

// ─── Category icon map ─────────────────────────────────────────────────────────
const CATEGORY_ICONS: Record<ZoneCategory, React.ElementType> = {
  groceries: ShoppingCart,
  workout: Dumbbell,
  skincare: Droplets,
  other: MoreHorizontal,
}

const CATEGORY_SUBTITLES: Record<ZoneCategory, string> = {
  groceries: 'Essentials',
  workout: 'Performance',
  skincare: 'Wellness',
  other: 'Assorted',
}

// ─── Category Card (2×2 grid with ghost icon) ──────────────────────────────────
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
  const activeItems = items.filter((i) => i.status !== 'done')
  const hasItems = items.length > 0

  const previewText =
    items.length === 0
      ? 'Nothing added yet'
      : activeItems.length === 0
      ? 'All done  ✓'
      : (activeItems[0]?.title ?? '')

  return (
    <motion.button
      onClick={onPress}
      whileTap={{ scale: 0.97 }}
      className="relative overflow-hidden text-left"
      style={{
        background: '#162232',
        border: `1px solid ${config.color}${hasItems ? '38' : '14'}`,
        borderRadius: 20,
        aspectRatio: '1',
        boxShadow: hasItems ? `0 4px 20px ${config.color}1A` : 'none',
        WebkitTapHighlightColor: 'transparent',
        cursor: 'pointer',
      }}
    >
      {/* Ghost icon — large, bottom-right, clipped */}
      <div
        className="ghost-icon absolute"
        style={{
          bottom: -16,
          right: -16,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <Icon size="60%" color={config.color} strokeWidth={1.2} style={{ display: 'block' }} />
      </div>

      {/* Foreground content */}
      <div className="absolute inset-0 flex flex-col" style={{ padding: 16 }}>
        {/* Small icon badge top-left */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: config.bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={20} color={config.color} strokeWidth={2.2} />
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Bottom labels */}
        <div>
          <p
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: config.color,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              marginBottom: 4,
            }}
          >
            {CATEGORY_SUBTITLES[config.id]}
          </p>
          <p style={{ fontSize: 20, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
            {config.label}
          </p>
          <p
            style={{
              fontSize: 12,
              color: items.length === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.45)',
              marginTop: 3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {previewText}
          </p>
        </div>
      </div>
    </motion.button>
  )
}

// ─── Status icon ───────────────────────────────────────────────────────────────
function StatusIcon({ status, color }: { status: ItemStatus; color: string }) {
  if (status === 'done') return <CheckCircle2 size={22} color={color} strokeWidth={2.2} />
  if (status === 'inprogress') return <Loader2 size={22} color="#F39C12" strokeWidth={2.2} />
  return <Circle size={22} color="rgba(255,255,255,0.3)" strokeWidth={1.6} />
}

// ─── Item Row ──────────────────────────────────────────────────────────────────
function ItemRow({
  item,
  config,
  onCycleStatus,
}: {
  item: BucketItem
  config: CategoryConfig
  onCycleStatus: () => void
  onDelete?: () => void
}) {
  const [showPaw, setShowPaw] = useState(item.status === 'done')

  function handleCycle() {
    haptics.light()
    onCycleStatus()
    const nextStatus = item.status === 'todo' ? 'inprogress' : item.status === 'inprogress' ? 'done' : 'todo'
    setShowPaw(nextStatus === 'done')
  }

  const isYouTube = item.youtubeUrl &&
    (item.youtubeUrl.includes('youtube.com') || item.youtubeUrl.includes('youtu.be'))

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: 14,
        background: 'rgba(22,34,50,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: item.status === 'done'
          ? '1px solid rgba(72,201,176,0.2)'
          : '1px solid rgba(255,255,255,0.07)',
        borderRadius: 16,
      }}
    >
      {/* Category icon badge */}
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          background: config.bgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {(() => {
          const Icon = CATEGORY_ICONS[item.category]
          return <Icon size={17} color={config.color} strokeWidth={2.2} />
        })()}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: item.status === 'done' ? 'rgba(255,255,255,0.4)' : '#fff',
            textDecoration: item.status === 'done' ? 'line-through' : 'none',
            textDecorationColor: 'rgba(255,255,255,0.3)',
            lineHeight: 1.3,
          }}
        >
          {item.title}
        </p>

        {item.description && (
          <p
            style={{
              fontSize: 12,
              color: 'rgba(255,255,255,0.38)',
              marginTop: 3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.description}
          </p>
        )}

        {item.youtubeUrl && (
          <a
            href={item.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { e.stopPropagation(); haptics.light() }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              marginTop: 6,
              padding: '5px 10px',
              borderRadius: 9999,
              background: isYouTube ? 'rgba(255,0,0,0.75)' : 'rgba(91,155,213,0.15)',
              fontSize: 11,
              fontWeight: 600,
              color: isYouTube ? '#fff' : '#5B9BD5',
              textDecoration: 'none',
            }}
          >
            {isYouTube ? <Play size={10} strokeWidth={2.5} /> : <ExternalLink size={10} strokeWidth={2.5} />}
            {isYouTube ? 'Watch on YouTube' : 'Open Link'}
          </a>
        )}
      </div>

      {/* Status button + paw */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={(e) => { e.stopPropagation(); handleCycle() }}
          style={{
            WebkitTapHighlightColor: 'transparent',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 2,
          }}
        >
          <StatusIcon status={item.status} color={config.color} />
        </motion.button>

        <AnimatePresence>
          {item.status === 'done' && showPaw && (
            <motion.span
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ type: 'spring', damping: 12, stiffness: 200 }}
              style={{ fontSize: 13 }}
            >
              🐾
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Zone Section ──────────────────────────────────────────────────────────────
function ZoneSection({
  title,
  iconColor,
  items,
  config,
  onCycleStatus,
  onDelete,
  defaultOpen = true,
}: {
  title: string
  iconColor: string
  items: BucketItem[]
  config: CategoryConfig
  onCycleStatus: (id: string) => void
  onDelete: (id: string) => void
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  if (items.length === 0) return null

  return (
    <div>
      <button
        onClick={() => { haptics.light(); setOpen((v) => !v) }}
        className="flex items-center gap-2 w-full px-1"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
          paddingTop: 8,
          paddingBottom: 8,
        }}
      >
        <span className="section-label">{title.toUpperCase()}</span>
        <span
          className="count-badge"
          style={{ background: iconColor, opacity: 0.9 }}
        >
          {items.length}
        </span>
        <div style={{ flex: 1 }} />
        {open ? (
          <ChevronDown size={12} color="rgba(255,255,255,0.3)" strokeWidth={2.5} />
        ) : (
          <ChevronRight size={12} color="rgba(255,255,255,0.3)" strokeWidth={2.5} />
        )}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 8, paddingTop: 4 }}>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                >
                  <ItemRow
                    item={item}
                    config={config}
                    onCycleStatus={() => onCycleStatus(item.id)}
                    onDelete={() => onDelete(item.id)}
                  />
                </motion.div>
              ))}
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
  config?: CategoryConfig
  onClose: () => void
  onAdd: (title: string, desc: string, url: string) => void
}) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [url, setUrl] = useState('')

  const isYouTubeCategory = category === 'workout' || category === 'skincare'
  const urlLabel = isYouTubeCategory ? 'YouTube / Tutorial Link (optional)' : 'Link (optional)'
  const urlPlaceholder = isYouTubeCategory ? 'https://youtube.com/watch?v=...' : 'https://...'

  const titlePlaceholders: Record<ZoneCategory, string> = {
    groceries: 'e.g. Chicken breast, Oat milk...',
    workout: 'e.g. 30-min HIIT, Leg day...',
    skincare: 'e.g. Vitamin C serum, SPF 50...',
    other: 'What do you want to add?',
  }

  const isYouTubeUrl = url.includes('youtube.com') || url.includes('youtu.be')

  function submit() {
    if (!title.trim()) return
    onAdd(title.trim(), desc.trim(), url.trim())
    haptics.success()
    onClose()
  }

  const navTitles: Record<ZoneCategory, string> = {
    groceries: 'Add Grocery Item',
    workout: 'Add Workout',
    skincare: 'Add Skincare Step',
    other: 'Add Item',
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0 sheet-backdrop"
        style={{ background: 'rgba(0,0,0,0.55)' }}
        onClick={onClose}
      />
      <motion.div
        className="relative z-10"
        style={{
          background: 'rgba(13,29,42,0.98)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderBottom: 'none',
          borderRadius: '28px 28px 0 0',
          paddingBottom: 'env(safe-area-inset-bottom, 24px)',
        }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)' }} />
        </div>

        {/* Title bar */}
        <div className="flex items-center justify-between px-6 py-4">
          <p style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{navTitles[category]}</p>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            style={{
              WebkitTapHighlightColor: 'transparent',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={20} color="rgba(255,255,255,0.5)" />
          </motion.button>
        </div>

        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 20 }}>
          {/* Category field label */}
          <FieldLabel text={navTitles[category].replace('Add ', '') + ' title'} />

          {/* Title input */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={titlePlaceholders[category]}
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            className="noc-field"
            style={{
              borderColor: title ? 'rgba(91,155,213,0.4)' : 'rgba(255,255,255,0.08)',
            }}
          />

          {/* Notes */}
          <div>
            <FieldLabel text="Notes" />
            <div style={{ height: 8 }} />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Optional notes..."
              rows={2}
              className="noc-field"
              style={{ resize: 'none', fontFamily: 'inherit' }}
            />
          </div>

          {/* URL */}
          <div>
            <FieldLabel text={urlLabel} />
            <div style={{ height: 8 }} />
            <div style={{ position: 'relative' }}>
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={urlPlaceholder}
                type="url"
                className="noc-field"
                style={{ paddingRight: url ? 40 : 16 }}
              />
              {url && (
                <button
                  onClick={() => setUrl('')}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    color: 'rgba(255,255,255,0.3)',
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            {isYouTubeUrl && (
              <div className="flex items-center gap-1.5 mt-2">
                <Play size={11} color="rgba(255,0,0,0.8)" strokeWidth={2.5} />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Will open in YouTube app</span>
              </div>
            )}
          </div>

          {/* Add button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={submit}
            style={{
              width: '100%',
              height: 52,
              borderRadius: 18,
              background: 'linear-gradient(90deg, #5B9BD5, #48C9B0)',
              color: '#0D1B2A',
              fontSize: 16,
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              opacity: title.trim() ? 1 : 0.45,
              transition: 'opacity 0.2s ease',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            Add Item
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function FieldLabel({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: 'rgba(91,155,213,0.7)',
          textTransform: 'uppercase',
          letterSpacing: '0.15em',
        }}
      >
        {text}
      </span>
    </div>
  )
}

// ─── Category Detail View ──────────────────────────────────────────────────────
function CategoryDetail({
  category,
  config,
  onBack,
}: {
  category: ZoneCategory
  config: CategoryConfig
  onBack: () => void
}) {
  const Icon = CATEGORY_ICONS[category]
  const { getByCategory, addItem, setStatus, deleteItem } = useZoneStore()
  const items = getByCategory(category)
  const [showAdd, setShowAdd] = useState(false)

  const todoItems = items.filter((i) => i.status === 'todo')
  const inProgressItems = items.filter((i) => i.status === 'inprogress')
  const doneItems = items.filter((i) => i.status === 'done')

  function handleCycleStatus(id: string) {
    const item = items.find((i) => i.id === id)
    if (!item) return
    const next: ItemStatus = item.status === 'todo' ? 'inprogress' : item.status === 'inprogress' ? 'done' : 'todo'
    setStatus(id, next)
  }

  function handleAdd(title: string, description: string, youtubeUrl: string) {
    addItem({
      category,
      title,
      description: description || undefined,
      youtubeUrl: youtubeUrl || undefined,
      status: 'todo',
    })
  }

  const isEmpty = items.length === 0

  return (
    <motion.div
      className="flex flex-col h-full"
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      style={{ background: '#0D1B2A' }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)', paddingBottom: 12 }}
      >
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { haptics.light(); onBack() }}
          className="flex items-center gap-1"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#5B9BD5',
            WebkitTapHighlightColor: 'transparent',
            padding: '4px 8px 4px 0',
            fontSize: 15,
            fontWeight: 500,
          }}
        >
          <ArrowLeft size={20} color="#5B9BD5" strokeWidth={2.2} />
          Back
        </motion.button>
        <div className="flex items-center gap-2 flex-1">
          <Icon size={18} color={config.color} strokeWidth={2.2} />
          <span style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>{config.label}</span>
        </div>
      </div>

      {/* Empty state */}
      {isEmpty ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8">
          <div
            style={{
              width: 90,
              height: 90,
              borderRadius: '50%',
              background: `${config.color}1A`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={38} color={config.color} strokeWidth={1.8} />
          </div>
          <p style={{ fontSize: 20, fontWeight: 700, color: 'rgba(255,255,255,0.8)', textAlign: 'center' }}>
            No {config.label.toLowerCase()} items yet
          </p>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.35)', textAlign: 'center' }}>
            Tap + to add your first item
          </p>
        </div>
      ) : (
        <div
          className="flex-1 scroll-container px-4"
          style={{ paddingBottom: 'calc(var(--tab-bar-total, 80px) + 100px)' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 8 }}>
            <ZoneSection
              title="In Progress"
              iconColor="#F39C12"
              items={inProgressItems}
              config={config}
              onCycleStatus={handleCycleStatus}
              onDelete={deleteItem}
              defaultOpen
            />
            <ZoneSection
              title="To Do"
              iconColor="#5B9BD5"
              items={todoItems}
              config={config}
              onCycleStatus={handleCycleStatus}
              onDelete={deleteItem}
              defaultOpen
            />
            <ZoneSection
              title="Done"
              iconColor="#48C9B0"
              items={doneItems}
              config={config}
              onCycleStatus={handleCycleStatus}
              onDelete={deleteItem}
              defaultOpen
            />
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        className="fab-btn fixed"
        style={{
          right: 20,
          bottom: 'calc(var(--tab-bar-total, 80px) + 16px)',
        }}
        onClick={() => { haptics.medium(); setShowAdd(true) }}
      >
        <Plus size={24} color="#0D1B2A" strokeWidth={2.5} />
      </button>

      <AnimatePresence>
        {showAdd && (
          <AddItemSheet
            key="add-sheet"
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
    <div className="h-full" style={{ background: '#0D1B2A' }}>
      <AnimatePresence mode="wait">
        {selected ? (
          <CategoryDetail
            key="detail"
            category={selected}
            config={CATEGORY_CONFIGS.find((c) => c.id === selected)!}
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
              className="px-4"
              style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)', paddingBottom: 8 }}
            >
              <h1 style={{ fontSize: 28, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
                Your Zone
              </h1>
            </div>

            {/* 2×2 Grid */}
            <div
              className="scroll-container"
              style={{
                flex: 1,
                padding: '8px 16px',
                paddingBottom: 'calc(var(--tab-bar-total, 80px) + 16px)',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                }}
              >
                {CATEGORY_CONFIGS.map((config) => (
                  <CategoryCard
                    key={config.id}
                    config={config}
                    items={getByCategory(config.id)}
                    onPress={() => { haptics.light(); setSelected(config.id) }}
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
