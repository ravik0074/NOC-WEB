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
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(13,27,42,0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="flex items-end justify-around px-2" style={{ height: 80 }}>
        {/* Tasks */}
        <NavButton
          id="todos"
          label="Tasks"
          isActive={activeTab === 'todos'}
          onPress={() => onTabChange('todos')}
        >
          <CheckSquare
            size={22}
            color={activeTab === 'todos' ? '#5B9BD5' : 'rgba(255,255,255,0.4)'}
            strokeWidth={activeTab === 'todos' ? 2.2 : 1.8}
          />
        </NavButton>

        {/* Your Zone */}
        <NavButton
          id="zone"
          label="Your Zone"
          isActive={activeTab === 'zone'}
          onPress={() => onTabChange('zone')}
        >
          <Layers
            size={22}
            color={activeTab === 'zone' ? '#5B9BD5' : 'rgba(255,255,255,0.4)'}
            strokeWidth={activeTab === 'zone' ? 2.2 : 1.8}
          />
        </NavButton>

        {/* Raised Mic Button */}
        <div className="flex flex-col items-center" style={{ marginBottom: 16 }}>
          <motion.button
            onTap={onMicPress}
            whileTap={{ scale: 0.92 }}
            className="flex items-center justify-center rounded-full no-select"
            style={{
              width: 56,
              height: 56,
              background: 'linear-gradient(135deg, #5B9BD5 0%, #48C9B0 100%)',
              boxShadow: '0 4px 20px rgba(91,155,213,0.5), 0 2px 8px rgba(0,0,0,0.4)',
            }}
            aria-label="Voice capture"
          >
            <Mic size={24} color="#fff" strokeWidth={2} />
          </motion.button>
        </div>

        {/* Vision */}
        <NavButton
          id="vision"
          label="Vision"
          isActive={activeTab === 'vision'}
          onPress={() => onTabChange('vision')}
        >
          <Eye
            size={22}
            color={activeTab === 'vision' ? '#5B9BD5' : 'rgba(255,255,255,0.4)'}
            strokeWidth={activeTab === 'vision' ? 2.2 : 1.8}
          />
        </NavButton>
      </div>
    </div>
  )
}

interface NavButtonProps {
  id: string
  label: string
  isActive: boolean
  onPress: () => void
  children: React.ReactNode
}

function NavButton({ id, label, isActive, onPress, children }: NavButtonProps) {
  return (
    <motion.button
      onTap={onPress}
      whileTap={{ scale: 0.9 }}
      className="flex flex-col items-center gap-1 no-select"
      style={{ width: 64, paddingBottom: 4 }}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
    >
      <div className="relative flex items-center justify-center" style={{ height: 28 }}>
        {children}
        {isActive && (
          <motion.div
            layoutId={`tab-dot-${id}`}
            className="absolute -bottom-1 rounded-full"
            style={{ width: 4, height: 4, background: '#5B9BD5' }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        )}
      </div>
      <span
        className="font-medium"
        style={{
          fontSize: 10,
          letterSpacing: '0.02em',
          color: isActive ? '#5B9BD5' : 'rgba(255,255,255,0.4)',
        }}
      >
        {label}
      </span>
    </motion.button>
  )
}
