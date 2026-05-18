import { motion } from 'framer-motion'
import { CheckCircle2, Star, Mic, Image } from 'lucide-react'
import type { TabId } from '../types'

interface TabBarProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  onMicPress: () => void
}

export function TabBar({ activeTab, onTabChange, onMicPress }: TabBarProps) {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 flex-shrink-0"
      style={{
        background: 'rgba(10,21,32,0.97)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '0.5px solid rgba(91,155,213,0.12)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div
        className="flex items-center px-2"
        style={{ height: 64 }}
      >
        {/* Tasks */}
        <TabButton
          label="Tasks"
          isActive={activeTab === 'todos'}
          onPress={() => onTabChange('todos')}
        >
          <CheckCircle2
            size={21}
            color={activeTab === 'todos' ? '#5B9BD5' : 'rgba(255,255,255,0.32)'}
            strokeWidth={activeTab === 'todos' ? 2.3 : 1.7}
          />
        </TabButton>

        {/* Your Zone */}
        <TabButton
          label="Your Zone"
          isActive={activeTab === 'zone'}
          onPress={() => onTabChange('zone')}
        >
          <Star
            size={21}
            color={activeTab === 'zone' ? '#5B9BD5' : 'rgba(255,255,255,0.32)'}
            strokeWidth={activeTab === 'zone' ? 2.3 : 1.7}
          />
        </TabButton>

        {/* Raised Mic Button — center */}
        <div
          className="flex flex-col items-center justify-center flex-1"
          style={{ marginTop: -20 }}
        >
          <motion.button
            onClick={onMicPress}
            whileTap={{ scale: 0.92 }}
            className="flex items-center justify-center rounded-full"
            style={{
              width: 46,
              height: 46,
              background: 'linear-gradient(135deg, #5B9BD5 0%, #48C9B0 100%)',
              boxShadow: '0 4px 18px rgba(91,155,213,0.55), 0 2px 6px rgba(0,0,0,0.4)',
              WebkitTapHighlightColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
            }}
            aria-label="Voice capture"
          >
            <Mic size={18} color="#0D1B2A" strokeWidth={2.3} />
          </motion.button>
          <span
            className="mt-1.5"
            style={{
              fontSize: 10,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.32)',
              letterSpacing: '0.02em',
            }}
          >
            Voice
          </span>
        </div>

        {/* Vision */}
        <TabButton
          label="Vision"
          isActive={activeTab === 'vision'}
          onPress={() => onTabChange('vision')}
        >
          <Image
            size={21}
            color={activeTab === 'vision' ? '#5B9BD5' : 'rgba(255,255,255,0.32)'}
            strokeWidth={activeTab === 'vision' ? 2.3 : 1.7}
          />
        </TabButton>
      </div>
    </div>
  )
}

interface TabButtonProps {
  label: string
  isActive: boolean
  onPress: () => void
  children: React.ReactNode
}

function TabButton({ label, isActive, onPress, children }: TabButtonProps) {
  return (
    <motion.button
      onClick={onPress}
      whileTap={{ scale: 0.88 }}
      className="flex flex-col items-center justify-center flex-1 py-2.5 gap-1"
      style={{
        WebkitTapHighlightColor: 'transparent',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
      }}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
    >
      <motion.div
        animate={{ scale: isActive ? 1.08 : 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="flex items-center justify-center"
        style={{ height: 24 }}
      >
        {children}
      </motion.div>
      <span
        style={{
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: '0.02em',
          color: isActive ? '#5B9BD5' : 'rgba(255,255,255,0.32)',
          transition: 'color 0.2s ease',
        }}
      >
        {label}
      </span>
    </motion.button>
  )
}
