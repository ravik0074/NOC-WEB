import { motion } from 'framer-motion'
import { CheckSquare, Layers, Eye, Mic } from 'lucide-react'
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
        borderTop: '0.5px solid rgba(91,155,213,0.15)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div
        className="flex items-center justify-around px-2"
        style={{ height: 64 }}
      >
        {/* Tasks */}
        <NavButton
          label="Tasks"
          isActive={activeTab === 'todos'}
          onPress={() => onTabChange('todos')}
        >
          <CheckSquare
            size={22}
            color={activeTab === 'todos' ? '#5B9BD5' : 'rgba(255,255,255,0.35)'}
            strokeWidth={activeTab === 'todos' ? 2.2 : 1.6}
          />
        </NavButton>

        {/* Your Zone */}
        <NavButton
          label="Your Zone"
          isActive={activeTab === 'zone'}
          onPress={() => onTabChange('zone')}
        >
          <Layers
            size={22}
            color={activeTab === 'zone' ? '#5B9BD5' : 'rgba(255,255,255,0.35)'}
            strokeWidth={activeTab === 'zone' ? 2.2 : 1.6}
          />
        </NavButton>

        {/* Raised Mic Button */}
        <div className="flex flex-col items-center justify-center" style={{ marginTop: -18 }}>
          <motion.button
            onClick={onMicPress}
            whileTap={{ scale: 0.9 }}
            className="flex items-center justify-center rounded-full"
            style={{
              width: 52,
              height: 52,
              background: 'linear-gradient(135deg, #5B9BD5 0%, #48C9B0 100%)',
              boxShadow: '0 4px 18px rgba(91,155,213,0.55), 0 2px 6px rgba(0,0,0,0.4)',
              WebkitTapHighlightColor: 'transparent',
            }}
            aria-label="Voice capture"
          >
            <Mic size={22} color="#0D1B2A" strokeWidth={2.2} />
          </motion.button>
          <span
            className="mt-1 font-medium"
            style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}
          >
            Voice
          </span>
        </div>

        {/* Vision */}
        <NavButton
          label="Vision"
          isActive={activeTab === 'vision'}
          onPress={() => onTabChange('vision')}
        >
          <Eye
            size={22}
            color={activeTab === 'vision' ? '#5B9BD5' : 'rgba(255,255,255,0.35)'}
            strokeWidth={activeTab === 'vision' ? 2.2 : 1.6}
          />
        </NavButton>
      </div>
    </div>
  )
}

interface NavButtonProps {
  label: string
  isActive: boolean
  onPress: () => void
  children: React.ReactNode
}

function NavButton({ label, isActive, onPress, children }: NavButtonProps) {
  return (
    <motion.button
      onClick={onPress}
      whileTap={{ scale: 0.88 }}
      className="flex flex-col items-center justify-center gap-1"
      style={{
        width: 72,
        height: 48,
        WebkitTapHighlightColor: 'transparent',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
      }}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
    >
      <div className="flex items-center justify-center" style={{ height: 24 }}>
        {children}
      </div>
      <span
        className="font-medium"
        style={{
          fontSize: 10,
          letterSpacing: '0.02em',
          color: isActive ? '#5B9BD5' : 'rgba(255,255,255,0.35)',
          transition: 'color 0.2s ease',
        }}
      >
        {label}
      </span>
    </motion.button>
  )
}
