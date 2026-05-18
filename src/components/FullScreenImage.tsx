import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

interface FullScreenImageProps {
  src: string
  onClose: () => void
}

export function FullScreenImage({ src, onClose }: FullScreenImageProps) {
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const lastTouchRef = useRef<{ dist: number; x: number; y: number } | null>(null)
  const isDraggingRef = useRef(false)
  const lastPosRef = useRef({ x: 0, y: 0 })

  // Close on escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Pinch-to-zoom
  function handleTouchStart(e: React.TouchEvent) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      lastTouchRef.current = {
        dist: Math.hypot(dx, dy),
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      }
    } else if (e.touches.length === 1 && scale > 1) {
      isDraggingRef.current = true
      lastPosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
  }

  function handleTouchMove(e: React.TouchEvent) {
    e.preventDefault()
    if (e.touches.length === 2 && lastTouchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const newDist = Math.hypot(dx, dy)
      const ratio = newDist / lastTouchRef.current.dist
      const newScale = Math.min(Math.max(scale * ratio, 1), 5)
      setScale(newScale)
      lastTouchRef.current.dist = newDist
    } else if (e.touches.length === 1 && isDraggingRef.current && scale > 1) {
      const dx = e.touches[0].clientX - lastPosRef.current.x
      const dy = e.touches[0].clientY - lastPosRef.current.y
      setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }))
      lastPosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
  }

  function handleTouchEnd() {
    lastTouchRef.current = null
    isDraggingRef.current = false
    if (scale <= 1.05) {
      setScale(1)
      setOffset({ x: 0, y: 0 })
    }
  }

  function handleDoubleTap() {
    if (scale > 1) {
      setScale(1)
      setOffset({ x: 0, y: 0 })
    } else {
      setScale(2.5)
    }
  }

  const lastTapRef = useRef(0)
  function handleTouchEndDouble(_e: React.TouchEvent) {
    handleTouchEnd()
    const now = Date.now()
    if (now - lastTapRef.current < 300) {
      handleDoubleTap()
    }
    lastTapRef.current = now
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.95)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => scale === 1 && onClose()}
      >
        {/* Close button */}
        <motion.button
          className="absolute top-4 right-4 z-10 flex items-center justify-center rounded-full"
          style={{
            width: 40,
            height: 40,
            background: 'rgba(255,255,255,0.12)',
            top: `calc(env(safe-area-inset-top, 0px) + 16px)`,
          }}
          onClick={onClose}
          whileTap={{ scale: 0.9 }}
        >
          <X size={20} color="#fff" />
        </motion.button>

        {/* Image */}
        <motion.img
          src={src}
          alt="Vision board tile"
          className="max-w-full max-h-full object-contain select-none"
          style={{
            transform: `scale(${scale}) translate(${offset.x / scale}px, ${offset.y / scale}px)`,
            transformOrigin: 'center center',
            cursor: scale > 1 ? 'grab' : 'zoom-in',
            touchAction: 'none',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEndDouble}
          onClick={() => { /* no-op: prevent backdrop close on image click */ }}
          draggable={false}
        />
      </motion.div>
    </AnimatePresence>
  )
}
