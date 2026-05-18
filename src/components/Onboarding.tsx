import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface SnowflakeData {
  id: number
  x: number
  size: number
  duration: number
  delay: number
  drift: number
  char: string
}

function generateSnowflakes(count: number): SnowflakeData[] {
  const chars = ['❄', '❅', '❆', '·', '•']
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    size: Math.random() * 14 + 8,
    duration: Math.random() * 5 + 4,
    delay: Math.random() * 6,
    drift: (Math.random() - 0.5) * 80,
    char: chars[Math.floor(Math.random() * chars.length)],
  }))
}

interface Props {
  onComplete: () => void
}

export function Onboarding({ onComplete }: Props) {
  const [phase, setPhase] = useState<'intro' | 'tagline' | 'done'>('intro')
  const snowflakes = useRef(generateSnowflakes(28))
  const [showButton, setShowButton] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('tagline'), 900)
    const t2 = setTimeout(() => setShowButton(true), 1800)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  return (
    <motion.div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0D1B2A 0%, #1B2E4A 100%)' }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
    >
      {/* Snowflakes */}
      {snowflakes.current.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: `${flake.x}%`,
            fontSize: `${flake.size}px`,
            '--duration': `${flake.duration}s`,
            '--delay': `${flake.delay}s`,
            '--drift': `${flake.drift}px`,
          } as React.CSSProperties}
        >
          {flake.char}
        </span>
      ))}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-8 text-center">
        {/* Wolf emoji */}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 12, stiffness: 180, delay: 0.1 }}
          className="text-8xl select-none"
          style={{ filter: 'drop-shadow(0 0 30px rgba(91,155,213,0.4))' }}
        >
          🐺
        </motion.div>

        {/* App name */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6, ease: 'easeOut' }}
          className="text-6xl font-bold tracking-widest"
          style={{ color: '#5B9BD5', letterSpacing: '0.25em' }}
        >
          NOC
        </motion.h1>

        {/* Tagline */}
        <AnimatePresence>
          {phase !== 'intro' && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="text-base text-white/60 tracking-wider uppercase"
              style={{ letterSpacing: '0.15em' }}
            >
              Run the trail. Howl at the moon.
            </motion.p>
          )}
        </AnimatePresence>

        {/* CTA button */}
        <AnimatePresence>
          {showButton && (
            <motion.button
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}
              onClick={onComplete}
              className="mt-8 px-10 py-4 rounded-2xl font-semibold text-white text-base tracking-wide"
              style={{
                background: 'linear-gradient(135deg, #5B9BD5 0%, #48C9B0 100%)',
                boxShadow: '0 8px 32px rgba(91,155,213,0.35)',
              }}
              whileTap={{ scale: 0.96 }}
            >
              Get Started
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom glow */}
      <div
        className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 100%, rgba(91,155,213,0.15) 0%, transparent 70%)',
        }}
      />
    </motion.div>
  )
}
