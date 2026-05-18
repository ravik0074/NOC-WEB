import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Star, Image } from 'lucide-react'

// ─── Aurora Background ─────────────────────────────────────────────────────────
function AuroraBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="aurora-blob1 absolute rounded-full"
        style={{
          width: '70%',
          paddingBottom: '55%',
          left: '15%',
          top: '10%',
          background: 'radial-gradient(ellipse, rgba(91,155,213,0.06) 0%, transparent 70%)',
        }}
      />
      <div
        className="aurora-blob2 absolute rounded-full"
        style={{
          width: '60%',
          paddingBottom: '50%',
          right: '5%',
          top: '25%',
          background: 'radial-gradient(ellipse, rgba(72,201,176,0.04) 0%, transparent 70%)',
        }}
      />
      <div
        className="aurora-blob3 absolute rounded-full"
        style={{
          width: '50%',
          paddingBottom: '40%',
          left: '10%',
          bottom: '20%',
          background: 'radial-gradient(ellipse, rgba(91,155,213,0.03) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}

// ─── Snow Particles ────────────────────────────────────────────────────────────
interface SnowParticle {
  id: number
  x: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
}

function generateSnowParticles(count: number): SnowParticle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    size: Math.random() * 2.5 + 1.5,
    duration: Math.random() * 6 + 4,
    delay: Math.random() * 8,
    drift: (Math.random() - 0.5) * 40,
    opacity: Math.random() * 0.25 + 0.1,
  }))
}

function SnowParticleLayer() {
  const particles = useRef(generateSnowParticles(40))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.current.map((p) => (
        <span
          key={p.id}
          className="snowflake"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            '--duration': `${p.duration}s`,
            '--delay': `${p.delay}s`,
            '--drift': `${p.drift}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}

// ─── Feature Pill ──────────────────────────────────────────────────────────────
function FeaturePill({
  icon: Icon,
  text,
  delay,
}: {
  icon: React.ElementType
  text: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: 'easeOut' }}
      className="flex items-center gap-4 px-5 py-4 w-full"
      style={{
        background: 'rgba(22,34,50,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(91,155,213,0.2)',
        borderRadius: 14,
      }}
    >
      <Icon size={16} color="#5B9BD5" strokeWidth={2.2} style={{ flexShrink: 0 }} />
      <span
        style={{
          fontSize: 15,
          fontWeight: 500,
          color: 'rgba(255,255,255,0.8)',
        }}
      >
        {text}
      </span>
    </motion.div>
  )
}

// ─── Onboarding ────────────────────────────────────────────────────────────────
interface Props {
  onComplete: () => void
}

export function Onboarding({ onComplete }: Props) {
  useEffect(() => {
    // prevent scroll
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0D1B2A 0%, #1B2E4A 100%)' }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
    >
      <AuroraBackground />
      <SnowParticleLayer />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center flex-1 px-6"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 20px) + 40px)' }}
      >
        {/* Wolf icon with pulsing glacier circles */}
        <div className="relative flex items-center justify-center" style={{ width: 180, height: 180 }}>
          {/* Outer pulse ring */}
          <div
            className="pulse-outer absolute rounded-full"
            style={{
              width: 220,
              height: 220,
              background: 'rgba(91,155,213,0.06)',
            }}
          />
          {/* Inner pulse ring */}
          <div
            className="pulse-inner absolute rounded-full"
            style={{
              width: 180,
              height: 180,
              background: 'rgba(91,155,213,0.12)',
            }}
          />
          {/* Wolf emoji */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 12, stiffness: 160, delay: 0.2 }}
            style={{ fontSize: 90, lineHeight: 1, userSelect: 'none', zIndex: 1 }}
          >
            🐺
          </motion.div>
        </div>

        {/* Spacer */}
        <div style={{ height: 36 }} />

        {/* Title: NOC */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6, ease: 'easeOut' }}
          style={{
            fontSize: 64,
            fontWeight: 900,
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Rounded', system-ui",
            background: 'linear-gradient(135deg, #EAF4FB 0%, #5B9BD5 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            lineHeight: 1,
            letterSpacing: '-0.02em',
          }}
        >
          NOC
        </motion.h1>

        {/* Subtitle: for Blue */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6, ease: 'easeOut' }}
          style={{
            fontSize: 18,
            fontWeight: 500,
            color: 'rgba(91,155,213,0.8)',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            marginTop: 8,
          }}
        >
          for Blue
        </motion.p>

        {/* Spacer */}
        <div style={{ height: 24 }} />

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.7, ease: 'easeOut' }}
          style={{
            fontSize: 16,
            fontWeight: 400,
            color: 'rgba(255,255,255,0.55)',
            textAlign: 'center',
            lineHeight: 1.7,
          }}
        >
          Run the trail. Howl at the moon.{'\n'}Know what you're chasing.
        </motion.p>

        {/* Feature pills */}
        <div style={{ height: 48 }} />
        <div className="flex flex-col gap-3 w-full">
          <FeaturePill icon={CheckCircle2} text="Daily tasks, beautifully tracked" delay={0.7} />
          <FeaturePill icon={Star} text="Bucket list goals, always visible" delay={0.8} />
          <FeaturePill icon={Image} text="Vision board for your year" delay={0.9} />
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, type: 'spring', damping: 18, stiffness: 180 }}
          onClick={onComplete}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-3"
          style={{
            height: 56,
            borderRadius: 18,
            background: 'linear-gradient(90deg, #5B9BD5 0%, #48C9B0 100%)',
            boxShadow: '0 8px 24px rgba(91,155,213,0.4)',
            fontSize: 18,
            fontWeight: 700,
            color: '#0D1B2A',
            border: 'none',
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent',
          }}
          aria-label="Let's Go"
        >
          Let's Go
          <span style={{ fontSize: 18 }}>→</span>
        </motion.button>

        <div style={{ height: 'calc(env(safe-area-inset-bottom, 0px) + 40px)' }} />
      </div>
    </motion.div>
  )
}
