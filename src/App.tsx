import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Onboarding } from './components/Onboarding'
import { TabBar } from './components/TabBar'
import { VoiceCapture } from './components/VoiceCapture'
import { TodoTab } from './tabs/TodoTab'
import { YourZoneTab } from './tabs/YourZoneTab'
import { VisionBoardTab } from './tabs/VisionBoardTab'
import { useTaskStore } from './store/taskStore'
import { useZoneStore } from './store/zoneStore'
import { useVisionStore } from './store/visionStore'
import type { TabId } from './types'

const ONBOARDING_KEY = 'noc_onboarding_done'

export default function App() {
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('todos')
  const [showVoice, setShowVoice] = useState(false)

  const hydrateTask = useTaskStore((s) => s.hydrate)
  const hydrateZone = useZoneStore((s) => s.hydrate)
  const hydrateVision = useVisionStore((s) => s.hydrate)
  const taskHydrated = useTaskStore((s) => s.hydrated)
  const zoneHydrated = useZoneStore((s) => s.hydrated)
  const visionHydrated = useVisionStore((s) => s.hydrated)

  // Hydrate stores on mount
  useEffect(() => {
    hydrateTask()
    hydrateZone()
    hydrateVision()
  }, [hydrateTask, hydrateZone, hydrateVision])

  // Check onboarding flag
  useEffect(() => {
    const done = localStorage.getItem(ONBOARDING_KEY) === '1'
    setOnboardingDone(done)
  }, [])

  function completeOnboarding() {
    localStorage.setItem(ONBOARDING_KEY, '1')
    setOnboardingDone(true)
  }

  const allHydrated = taskHydrated && zoneHydrated && visionHydrated

  // Show nothing until we know onboarding state + stores hydrated
  if (onboardingDone === null || !allHydrated) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ background: '#0D1B2A' }}
      >
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-4xl"
        >
          🐺
        </motion.div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: '#0D1B2A' }}>
      <AnimatePresence>
        {!onboardingDone && (
          <Onboarding key="onboarding" onComplete={completeOnboarding} />
        )}
      </AnimatePresence>

      {onboardingDone && (
        <>
          {/* Tab content */}
          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {activeTab === 'todos' && (
                <motion.div
                  key="todos"
                  className="absolute inset-0 flex flex-col"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <TabHeader title="Tasks" />
                  <div className="flex-1 overflow-hidden">
                    <TodoTab />
                  </div>
                </motion.div>
              )}

              {activeTab === 'zone' && (
                <motion.div
                  key="zone"
                  className="absolute inset-0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <YourZoneTab />
                </motion.div>
              )}

              {activeTab === 'vision' && (
                <motion.div
                  key="vision"
                  className="absolute inset-0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <VisionBoardTab />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Tab bar */}
          <TabBar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onMicPress={() => setShowVoice(true)}
          />

          {/* Voice capture sheet */}
          <AnimatePresence>
            {showVoice && (
              <VoiceCapture
                key="voice"
                onClose={() => setShowVoice(false)}
                onNavigate={(tab) => {
                  setActiveTab(tab)
                  setShowVoice(false)
                }}
              />
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  )
}

function TabHeader({ title }: { title: string }) {
  return (
    <div
      className="px-4 flex-shrink-0"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)', paddingBottom: 4 }}
    >
      <h1 className="text-2xl font-bold text-white">{title}</h1>
    </div>
  )
}
