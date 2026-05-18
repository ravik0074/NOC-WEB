import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Share2, X, ImageIcon, Quote as QuoteIcon, Maximize2 } from 'lucide-react'
import { useVisionStore } from '../store/visionStore'
import { FullScreenImage } from '../components/FullScreenImage'
import { haptics } from '../utils/haptics'
import { QUOTE_COLORS } from '../types'
import type { VisionTile } from '../types'

// ─── Aurora Background ─────────────────────────────────────────────────────────
function AuroraBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ opacity: 0.5 }}>
      <div
        className="aurora-blob1 absolute rounded-full"
        style={{
          width: '80%',
          paddingBottom: '60%',
          left: '10%',
          top: '5%',
          background: 'radial-gradient(ellipse, rgba(91,155,213,0.06) 0%, transparent 70%)',
        }}
      />
      <div
        className="aurora-blob2 absolute rounded-full"
        style={{
          width: '60%',
          paddingBottom: '45%',
          right: '0',
          top: '30%',
          background: 'radial-gradient(ellipse, rgba(72,201,176,0.04) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}

// ─── Quote Tile ────────────────────────────────────────────────────────────────
function QuoteTile({
  tile,
  onLongPress,
}: {
  tile: VisionTile
  onLongPress: () => void
}) {
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  return (
    <motion.div
      onTouchStart={() => {
        pressTimer.current = setTimeout(() => { haptics.longPress(); onLongPress() }, 600)
      }}
      onTouchEnd={() => { if (pressTimer.current) clearTimeout(pressTimer.current) }}
      onContextMenu={(e) => { e.preventDefault(); onLongPress() }}
      whileTap={{ scale: 0.98 }}
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        position: 'relative',
      }}
    >
      {/* Colored background */}
      <div
        style={{
          background: tile.quoteColor ?? '#1B2E4A',
          padding: 12,
          minHeight: 120,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Gradient overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 60%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <span
            style={{
              display: 'block',
              fontSize: 24,
              fontWeight: 900,
              color: 'rgba(255,255,255,0.3)',
              lineHeight: 1,
              marginBottom: 8,
              fontFamily: 'Georgia, serif',
            }}
          >
            ❝
          </span>
          <p
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: tile.quoteText ? '#fff' : 'rgba(255,255,255,0.25)',
              lineHeight: 1.5,
              letterSpacing: '0.01em',
            }}
          >
            {tile.quoteText || 'Add your intention...'}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Image Tile ────────────────────────────────────────────────────────────────
function ImageTile({
  tile,
  onPress,
  onLongPress,
}: {
  tile: VisionTile
  onPress: () => void
  onLongPress: () => void
}) {
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  return (
    <motion.div
      onTouchStart={() => {
        pressTimer.current = setTimeout(() => { haptics.longPress(); onLongPress() }, 600)
      }}
      onTouchEnd={() => { if (pressTimer.current) clearTimeout(pressTimer.current) }}
      onContextMenu={(e) => { e.preventDefault(); onLongPress() }}
      onClick={onPress}
      whileTap={{ scale: 0.98 }}
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        cursor: 'pointer',
        position: 'relative',
      }}
    >
      {tile.imageBase64 ? (
        <>
          <img
            src={tile.imageBase64}
            alt="Vision tile"
            draggable={false}
            style={{
              width: '100%',
              display: 'block',
              aspectRatio: tile.imageAspectRatio ? String(tile.imageAspectRatio) : '1',
              objectFit: 'cover',
            }}
          />
          {/* Expand icon */}
          <div
            style={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              padding: 5,
              borderRadius: 6,
              background: 'rgba(22,34,50,0.7)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Maximize2 size={10} color="rgba(255,255,255,0.7)" strokeWidth={2.5} />
          </div>
        </>
      ) : (
        <div
          style={{
            aspectRatio: '1',
            background: 'rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ImageIcon size={28} color="rgba(255,255,255,0.2)" strokeWidth={1.5} />
        </div>
      )}
    </motion.div>
  )
}

// ─── Delete Confirm Sheet ─────────────────────────────────────────────────────
function DeleteConfirm({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0 sheet-backdrop"
        style={{ background: 'rgba(0,0,0,0.6)' }}
        onClick={onCancel}
      />
      <motion.div
        className="relative z-10"
        style={{
          background: 'rgba(22,34,50,0.97)',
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
        <div className="flex justify-center pt-3 pb-2">
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)' }} />
        </div>
        <div style={{ padding: '8px 24px 8px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ fontSize: 16, fontWeight: 600, color: '#fff', textAlign: 'center' }}>Delete this tile?</p>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>This cannot be undone.</p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => { haptics.heavy(); onConfirm() }}
            style={{
              width: '100%',
              padding: '14px 0',
              borderRadius: 18,
              background: 'rgba(231,76,60,0.15)',
              color: '#E74C3C',
              border: '1px solid rgba(231,76,60,0.3)',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            Delete
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onCancel}
            style={{
              width: '100%',
              padding: '13px 0',
              borderRadius: 18,
              background: 'rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.7)',
              border: 'none',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
              marginBottom: 8,
            }}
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
        onAddImage(base64, img.naturalWidth / img.naturalHeight)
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
      <motion.div
        className="absolute inset-0 sheet-backdrop"
        style={{ background: 'rgba(0,0,0,0.55)' }}
        onClick={onClose}
      />
      <motion.div
        className="relative z-10"
        style={{
          background: 'rgba(22,34,50,0.97)',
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

        <div className="flex items-center justify-between px-6 py-4">
          <p style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>
            {mode === 'choose' ? 'Add to Vision Board' : 'Add Quote'}
          </p>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => mode === 'quote' ? setMode('choose') : onClose()}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, WebkitTapHighlightColor: 'transparent' }}
          >
            <X size={20} color="rgba(255,255,255,0.5)" />
          </motion.button>
        </div>

        {mode === 'choose' && (
          <div style={{ padding: '0 24px 24px', display: 'flex', gap: 14 }}>
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex flex-col items-center gap-3 py-6 rounded-2xl"
              style={{
                background: 'rgba(91,155,213,0.12)',
                border: '1px solid rgba(91,155,213,0.25)',
                cursor: 'pointer',
                WebkitTapHighlightColor: 'transparent',
              }}
              onClick={() => fileRef.current?.click()}
            >
              <ImageIcon size={28} color="#5B9BD5" strokeWidth={1.8} />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#5B9BD5' }}>Photo</span>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Camera or Gallery</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex flex-col items-center gap-3 py-6 rounded-2xl"
              style={{
                background: 'rgba(72,201,176,0.12)',
                border: '1px solid rgba(72,201,176,0.25)',
                cursor: 'pointer',
                WebkitTapHighlightColor: 'transparent',
              }}
              onClick={() => setMode('quote')}
            >
              <QuoteIcon size={28} color="#48C9B0" strokeWidth={1.8} />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#48C9B0' }}>Quote</span>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Colored card</span>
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
          <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <textarea
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Enter your quote or affirmation..."
              rows={4}
              autoFocus
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 16,
                padding: '14px 16px',
                fontSize: 14,
                color: '#fff',
                resize: 'none',
                fontFamily: 'inherit',
                outline: 'none',
              }}
            />

            {/* Color picker */}
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 10 }}>
                Card Color
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {QUOTE_COLORS.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setQuoteColor(c)}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: c,
                      border: quoteColor === c ? '2px solid #5B9BD5' : '2px solid rgba(255,255,255,0.15)',
                      cursor: 'pointer',
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            {quoteText.trim() && (
              <div
                style={{
                  borderRadius: 16,
                  padding: 16,
                  background: quoteColor,
                  border: '1px solid rgba(255,255,255,0.12)',
                  minHeight: 80,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  fontSize: 13,
                  color: '#fff',
                  fontWeight: 600,
                  lineHeight: 1.5,
                }}
              >
                {quoteText}
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={submitQuote}
              style={{
                width: '100%',
                height: 52,
                borderRadius: 18,
                background: 'linear-gradient(90deg, #5B9BD5, #48C9B0)',
                color: '#0D1B2A',
                fontSize: 15,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                opacity: quoteText.trim() ? 1 : 0.45,
                transition: 'opacity 0.2s ease',
                WebkitTapHighlightColor: 'transparent',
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

  const heights: number[] = []
  for (const tile of tiles) {
    if (tile.type === 'image' && tile.imageBase64) {
      const img = new window.Image()
      await new Promise<void>((res) => { img.onload = () => res(); img.src = tile.imageBase64! })
      heights.push(colW / (img.naturalWidth / img.naturalHeight))
    } else {
      const qLen = (tile.quoteText ?? '').length
      heights.push(qLen > 80 ? 240 : 180)
    }
  }

  const colHeights = [gap, gap]
  const positions: { col: number; y: number; h: number }[] = []
  for (let i = 0; i < tiles.length; i++) {
    const col = colHeights[0] <= colHeights[1] ? 0 : 1
    positions.push({ col, y: colHeights[col], h: heights[i] })
    colHeights[col] += heights[i] + gap
  }

  canvas.width = W
  canvas.height = Math.max(...colHeights) + gap
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#0D1B2A'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i]
    const { col, y, h } = positions[i]
    const x = gap + col * (colW + gap)
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x, y, colW, h, 16)
    ctx.clip()
    if (tile.type === 'image' && tile.imageBase64) {
      const img = new window.Image()
      await new Promise<void>((res) => { img.onload = () => res(); img.src = tile.imageBase64! })
      ctx.drawImage(img, x, y, colW, h)
    } else {
      ctx.fillStyle = tile.quoteColor ?? '#1B2E4A'
      ctx.fillRect(x, y, colW, h)
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      ctx.font = `600 ${Math.floor(colW * 0.055)}px -apple-system, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const words = (tile.quoteText ?? '').split(' ')
      const lineH = colW * 0.07
      const maxW = colW - 40
      const lines: string[] = []
      let line = ''
      for (const w of words) {
        const test = line ? `${line} ${w}` : w
        if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w }
        else { line = test }
      }
      if (line) lines.push(line)
      const startY = y + h / 2 - (lines.length * lineH) / 2
      lines.forEach((l, j) => ctx.fillText(l, x + colW / 2, startY + j * lineH + lineH / 2))
    }
    ctx.restore()
  }

  const link = document.createElement('a')
  link.download = `vision-board-${new Date().getFullYear()}.png`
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

  const currentYear = new Date().getFullYear()

  // Distribute tiles into two columns (masonry)
  const leftTiles: VisionTile[] = []
  const rightTiles: VisionTile[] = []
  let leftH = 0
  let rightH = 0

  for (const tile of tiles) {
    const h = tile.type === 'image' ? (tile.imageAspectRatio ? 1 / tile.imageAspectRatio * 160 + 40 : 200) : (tile.quoteText && tile.quoteText.length > 80 ? 160 : 120)
    if (leftH <= rightH) { leftTiles.push(tile); leftH += h + 10 }
    else { rightTiles.push(tile); rightH += h + 10 }
  }

  async function handleExport() {
    setExporting(true)
    try { await exportBoard(tiles) }
    finally { setExporting(false) }
  }

  return (
    <div className="flex flex-col h-full relative" style={{ background: '#0D1B2A' }}>
      <AuroraBackground />

      {/* Header */}
      <div
        className="relative z-10 flex items-center justify-between px-4"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)', paddingBottom: 8 }}
      >
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#fff' }}>Vision Board</h1>

        <div className="flex items-center gap-2">
          {/* Year badge */}
          <div
            style={{
              padding: '5px 10px',
              borderRadius: 9999,
              background: 'rgba(91,155,213,0.1)',
              fontSize: 14,
              fontWeight: 700,
              color: 'rgba(91,155,213,0.7)',
            }}
          >
            {currentYear}
          </div>

          {/* Export button */}
          {tiles.length > 0 && (
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={handleExport}
              disabled={exporting}
              style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                background: 'rgba(22,34,50,0.85)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(91,155,213,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <Share2 size={18} color="#5B9BD5" strokeWidth={2.2} />
            </motion.button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {tiles.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-5 px-10 text-center relative z-10">
          <span style={{ fontSize: 64 }}>🌠</span>
          <p style={{ fontSize: 22, fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>
            Your vision board is blank
          </p>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.35)', lineHeight: 1.5 }}>
            Add images and intentions that inspire you
          </p>
        </div>
      ) : (
        /* Masonry grid */
        <div
          className="flex-1 scroll-container relative z-10"
          style={{
            padding: '4px 12px',
            paddingBottom: 'calc(var(--tab-bar-total, 80px) + 80px)',
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            {/* Left column */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {leftTiles.map((tile) =>
                tile.type === 'image' ? (
                  <motion.div
                    key={tile.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.22 }}
                  >
                    <ImageTile
                      tile={tile}
                      onPress={() => tile.imageBase64 && setViewImage(tile.imageBase64)}
                      onLongPress={() => setDeleteId(tile.id)}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={tile.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.22 }}
                  >
                    <QuoteTile tile={tile} onLongPress={() => setDeleteId(tile.id)} />
                  </motion.div>
                )
              )}
            </div>
            {/* Right column */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {rightTiles.map((tile) =>
                tile.type === 'image' ? (
                  <motion.div
                    key={tile.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.22 }}
                  >
                    <ImageTile
                      tile={tile}
                      onPress={() => tile.imageBase64 && setViewImage(tile.imageBase64)}
                      onLongPress={() => setDeleteId(tile.id)}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={tile.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.22 }}
                  >
                    <QuoteTile tile={tile} onLongPress={() => setDeleteId(tile.id)} />
                  </motion.div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        className="fab-btn fixed z-10"
        style={{
          right: 20,
          bottom: 'calc(var(--tab-bar-total, 80px) + 16px)',
        }}
        onClick={() => { haptics.medium(); setShowAdd(true) }}
        aria-label="Add to vision board"
      >
        <Plus size={24} color="#0D1B2A" strokeWidth={2.5} />
      </button>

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
            onConfirm={() => { deleteTile(deleteId); setDeleteId(null); haptics.medium() }}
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
