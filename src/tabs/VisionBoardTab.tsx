import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Download, X, Image, Quote } from 'lucide-react'
import { useVisionStore } from '../store/visionStore'
import { FullScreenImage } from '../components/FullScreenImage'
import { haptics } from '../utils/haptics'
import { QUOTE_COLORS } from '../types'
import type { VisionTile } from '../types'

// ─── Quote Tile ────────────────────────────────────────────────────────────────
function QuoteTileView({ tile, onLongPress }: { tile: VisionTile; onLongPress: () => void }) {
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function handleTouchStart() {
    pressTimer.current = setTimeout(() => {
      haptics.longPress()
      onLongPress()
    }, 500)
  }
  function handleTouchEnd() {
    if (pressTimer.current) clearTimeout(pressTimer.current)
  }

  return (
    <motion.div
      className="rounded-2xl flex items-center justify-center p-5 relative overflow-hidden"
      style={{
        background: tile.quoteColor ?? '#1B2E4A',
        border: '1px solid rgba(255,255,255,0.12)',
        minHeight: 140,
      }}
      whileTap={{ scale: 0.98 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="text-center">
        <span
          className="block text-4xl leading-none mb-3"
          style={{ color: 'rgba(255,255,255,0.25)', fontFamily: 'Georgia, serif' }}
        >
          ❝
        </span>
        <p className="text-sm font-medium leading-relaxed text-white/90">{tile.quoteText}</p>
      </div>
    </motion.div>
  )
}

// ─── Image Tile ────────────────────────────────────────────────────────────────
function ImageTileView({
  tile,
  onPress,
  onLongPress,
}: {
  tile: VisionTile
  onPress: () => void
  onLongPress: () => void
}) {
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function handleTouchStart() {
    pressTimer.current = setTimeout(() => {
      haptics.longPress()
      onLongPress()
    }, 500)
  }
  function handleTouchEnd() {
    if (pressTimer.current) clearTimeout(pressTimer.current)
  }

  return (
    <motion.div
      className="rounded-2xl overflow-hidden relative"
      style={{
        border: '1px solid rgba(255,255,255,0.1)',
        aspectRatio: tile.imageAspectRatio ? String(tile.imageAspectRatio) : '1',
      }}
      whileTap={{ scale: 0.98 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={onPress}
    >
      <img
        src={tile.imageBase64}
        alt="Vision board"
        className="w-full h-full object-cover"
        draggable={false}
      />
    </motion.div>
  )
}

// ─── Delete Overlay ────────────────────────────────────────────────────────────
function DeleteConfirm({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.6)' }} onClick={onCancel} />
      <motion.div
        className="relative z-10 rounded-t-3xl"
        style={{
          background: 'rgba(22,34,50,0.97)',
          backdropFilter: 'blur(30px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderBottom: 'none',
          paddingBottom: 'env(safe-area-inset-bottom, 24px)',
        }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        <div className="flex justify-center pt-3 pb-2">
          <div className="rounded-full" style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.2)' }} />
        </div>
        <div className="px-6 pt-2 pb-6 flex flex-col gap-3">
          <p className="text-base font-semibold text-white text-center">Delete this tile?</p>
          <p className="text-sm text-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
            This cannot be undone.
          </p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => { haptics.heavy(); onConfirm() }}
            className="w-full py-4 rounded-2xl text-sm font-bold"
            style={{ background: 'rgba(231,76,60,0.15)', color: '#E74C3C', border: '1px solid rgba(231,76,60,0.3)' }}
          >
            <Trash2 size={16} className="inline mr-2" />
            Delete
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onCancel}
            className="w-full py-3.5 rounded-2xl text-sm font-medium"
            style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)' }}
          >
            Cancel
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Add Tile Sheet ────────────────────────────────────────────────────────────
function AddTileSheet({
  onClose,
  onAddImage,
  onAddQuote,
}: {
  onClose: () => void
  onAddImage: (base64: string, aspect: number) => void
  onAddQuote: (text: string, color: string) => void
}) {
  const [mode, setMode] = useState<'choose' | 'quote'>('choose')
  const [quoteText, setQuoteText] = useState('')
  const [quoteColor, setQuoteColor] = useState(QUOTE_COLORS[0])
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result as string
      const img = new window.Image()
      img.onload = () => {
        const aspect = img.naturalWidth / img.naturalHeight
        onAddImage(base64, aspect)
        haptics.success()
        onClose()
      }
      img.src = base64
    }
    reader.readAsDataURL(file)
  }

  function submitQuote() {
    if (!quoteText.trim()) return
    onAddQuote(quoteText.trim(), quoteColor)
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
      <motion.div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.55)' }} onClick={onClose} />
      <motion.div
        className="relative z-10 rounded-t-3xl"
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
          <p className="text-base font-bold text-white">
            {mode === 'choose' ? 'Add to Vision Board' : 'Add Quote'}
          </p>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onTap={() => mode === 'quote' ? setMode('choose') : onClose()}
          >
            <X size={20} color="rgba(255,255,255,0.5)" />
          </motion.button>
        </div>

        {mode === 'choose' && (
          <div className="px-6 pb-6 flex gap-4">
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex flex-col items-center gap-3 py-6 rounded-2xl"
              style={{ background: 'rgba(91,155,213,0.12)', border: '1px solid rgba(91,155,213,0.25)' }}
              onClick={() => fileRef.current?.click()}
            >
              <Image size={28} color="#5B9BD5" />
              <span className="text-sm font-semibold" style={{ color: '#5B9BD5' }}>Photo</span>
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Camera or Gallery</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex flex-col items-center gap-3 py-6 rounded-2xl"
              style={{ background: 'rgba(72,201,176,0.12)', border: '1px solid rgba(72,201,176,0.25)' }}
              onClick={() => setMode('quote')}
            >
              <Quote size={28} color="#48C9B0" />
              <span className="text-sm font-semibold" style={{ color: '#48C9B0' }}>Quote</span>
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Colored card</span>
            </motion.button>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFile}
            />
          </div>
        )}

        {mode === 'quote' && (
          <div className="px-6 pb-6 flex flex-col gap-4">
            <textarea
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Enter your quote or affirmation..."
              rows={4}
              autoFocus
              className="w-full rounded-2xl px-4 py-3 text-sm text-white placeholder-white/30 resize-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            />

            {/* Color picker */}
            <div>
              <p className="text-xs uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Card Color
              </p>
              <div className="flex gap-2 flex-wrap">
                {QUOTE_COLORS.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setQuoteColor(c)}
                    className="rounded-xl"
                    style={{
                      width: 36,
                      height: 36,
                      background: c,
                      border: quoteColor === c ? '2px solid #5B9BD5' : '2px solid rgba(255,255,255,0.15)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            {quoteText && (
              <div
                className="rounded-2xl p-4 flex items-center justify-center"
                style={{ background: quoteColor, border: '1px solid rgba(255,255,255,0.12)', minHeight: 100 }}
              >
                <p className="text-sm text-white/90 text-center font-medium">{quoteText}</p>
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={submitQuote}
              className="w-full py-4 rounded-2xl text-sm font-bold text-white"
              style={{
                background: 'linear-gradient(135deg, #5B9BD5, #48C9B0)',
                opacity: quoteText.trim() ? 1 : 0.5,
              }}
            >
              Add to Board
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

// ─── Export to canvas ──────────────────────────────────────────────────────────
async function exportBoard(tiles: VisionTile[]) {
  const canvas = document.createElement('canvas')
  const W = 1080
  const cols = 2
  const gap = 16
  const colW = (W - gap * (cols + 1)) / cols

  // Pre-measure heights
  const heights: number[] = []
  for (const tile of tiles) {
    if (tile.type === 'image' && tile.imageBase64) {
      const img = new window.Image()
      await new Promise<void>((res) => {
        img.onload = () => res()
        img.src = tile.imageBase64!
      })
      const ar = img.naturalWidth / img.naturalHeight
      heights.push(colW / ar)
    } else {
      heights.push(200)
    }
  }

  // Layout columns
  const colHeights = [gap, gap]
  const positions: { col: number; y: number; h: number }[] = []

  for (let i = 0; i < tiles.length; i++) {
    const col = colHeights[0] <= colHeights[1] ? 0 : 1
    positions.push({ col, y: colHeights[col], h: heights[i] })
    colHeights[col] += heights[i] + gap
  }

  const totalH = Math.max(...colHeights) + gap
  canvas.width = W
  canvas.height = totalH

  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#0D1B2A'
  ctx.fillRect(0, 0, W, totalH)

  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i]
    const { col, y, h } = positions[i]
    const x = gap + col * (colW + gap)

    if (tile.type === 'image' && tile.imageBase64) {
      const img = new window.Image()
      await new Promise<void>((res) => { img.onload = () => res(); img.src = tile.imageBase64! })
      // Rounded rect clip
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x, y, colW, h, 16)
      ctx.clip()
      ctx.drawImage(img, x, y, colW, h)
      ctx.restore()
    } else {
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x, y, colW, h, 16)
      ctx.clip()
      ctx.fillStyle = tile.quoteColor ?? '#1B2E4A'
      ctx.fillRect(x, y, colW, h)
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.font = `${Math.floor(colW * 0.06)}px -apple-system, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      // Word wrap
      const words = (tile.quoteText ?? '').split(' ')
      const lineH = colW * 0.075
      const maxW = colW - 40
      const lines: string[] = []
      let line = ''
      for (const w of words) {
        const test = line ? `${line} ${w}` : w
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line)
          line = w
        } else {
          line = test
        }
      }
      if (line) lines.push(line)
      const totalTextH = lines.length * lineH
      const startY = y + h / 2 - totalTextH / 2
      lines.forEach((l, j) => ctx.fillText(l, x + colW / 2, startY + j * lineH + lineH / 2))
      ctx.restore()
    }
  }

  const link = document.createElement('a')
  link.download = 'vision-board.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}

// ─── Vision Board Tab ──────────────────────────────────────────────────────────
export function VisionBoardTab() {
  const { tiles, addImageTile, addQuoteTile, deleteTile } = useVisionStore()
  const [showAdd, setShowAdd] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [viewImage, setViewImage] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  // Masonry: two columns
  const leftTiles = tiles.filter((_, i) => i % 2 === 0)
  const rightTiles = tiles.filter((_, i) => i % 2 !== 0)

  async function handleExport() {
    setExporting(true)
    try {
      await exportBoard(tiles)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 pt-4 pb-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Vision Board</h1>
          <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {tiles.length} {tiles.length === 1 ? 'tile' : 'tiles'}
          </p>
        </div>
        {tiles.length > 0 && (
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
            style={{
              background: 'rgba(91,155,213,0.15)',
              border: '1px solid rgba(91,155,213,0.3)',
              color: '#5B9BD5',
            }}
          >
            <Download size={15} />
            {exporting ? 'Exporting...' : 'Export'}
          </motion.button>
        )}
      </div>

      {/* Masonry grid */}
      {tiles.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8 text-center">
          <div
            className="rounded-3xl flex items-center justify-center"
            style={{ width: 80, height: 80, background: 'rgba(91,155,213,0.1)' }}
          >
            <Quote size={36} color="#5B9BD5" strokeWidth={1.5} />
          </div>
          <p className="text-lg font-semibold text-white">Your vision board is empty</p>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Add photos and quotes to visualize your goals
          </p>
        </div>
      ) : (
        <div
          className="flex-1 scroll-container px-3"
          style={{ paddingBottom: 'var(--tab-bar-total, 96px)' }}
        >
          <div className="flex gap-3 pt-1">
            {/* Left column */}
            <div className="flex-1 flex flex-col gap-3">
              {leftTiles.map((tile) =>
                tile.type === 'image' ? (
                  <ImageTileView
                    key={tile.id}
                    tile={tile}
                    onPress={() => setViewImage(tile.imageBase64!)}
                    onLongPress={() => setDeleteId(tile.id)}
                  />
                ) : (
                  <QuoteTileView
                    key={tile.id}
                    tile={tile}
                    onLongPress={() => setDeleteId(tile.id)}
                  />
                )
              )}
            </div>
            {/* Right column */}
            <div className="flex-1 flex flex-col gap-3">
              {rightTiles.map((tile) =>
                tile.type === 'image' ? (
                  <ImageTileView
                    key={tile.id}
                    tile={tile}
                    onPress={() => setViewImage(tile.imageBase64!)}
                    onLongPress={() => setDeleteId(tile.id)}
                  />
                ) : (
                  <QuoteTileView
                    key={tile.id}
                    tile={tile}
                    onLongPress={() => setDeleteId(tile.id)}
                  />
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAB */}
      <motion.button
        className="fixed right-5 flex items-center justify-center rounded-full shadow-2xl"
        style={{
          bottom: 'calc(var(--tab-bar-total, 96px) + 16px)',
          width: 56,
          height: 56,
          background: 'linear-gradient(135deg, #5B9BD5, #48C9B0)',
          boxShadow: '0 4px 20px rgba(91,155,213,0.45)',
        }}
        whileTap={{ scale: 0.92 }}
        onTap={() => setShowAdd(true)}
      >
        <Plus size={24} color="#fff" />
      </motion.button>

      {/* Modals */}
      <AnimatePresence>
        {showAdd && (
          <AddTileSheet
            key="add"
            onClose={() => setShowAdd(false)}
            onAddImage={addImageTile}
            onAddQuote={addQuoteTile}
          />
        )}
        {deleteId && (
          <DeleteConfirm
            key="delete"
            onConfirm={() => { deleteTile(deleteId); setDeleteId(null) }}
            onCancel={() => setDeleteId(null)}
          />
        )}
      </AnimatePresence>

      {/* Full screen image */}
      <AnimatePresence>
        {viewImage && (
          <FullScreenImage
            key="fullscreen"
            src={viewImage}
            onClose={() => setViewImage(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
