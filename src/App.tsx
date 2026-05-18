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

  useEffect(() => {
    hydrateTask()
    hydrateZone()
    hydrateVision()
  }, [hydrateTask, hydrateZone, hydrateVision])

  useEffect(() => {
    const done = localStorage.getItem(ONBOARDING_KEY) === '1'
    setOnboardingDone(done)
  }, [])

  function completeOnboarding() {
    localStorage.setItem(ONBOARDING_KEY, '1')
    setOnboardingDone(true)
  }

  const allHydrated = taskHydrated && zoneHydrated && visionHydrated

  // Loading screen — wolf emoji pulsing
  if (onboardingDone === null || !allHydrated) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ background: '#0D1B2A' }}
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ fontSize: 56 }}
        >
          🐺
        </motion.div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0"
      style={{ background: '#0D1B2A', overflow: 'hidden' }}
    >
      {/* Onboarding overlay */}
      <AnimatePresence>
        {!onboardingDone && (
          <Onboarding key="onboarding" onComplete={completeOnboarding} />
        )}
      </AnimatePresence>

      {onboardingDone && (
        <>
          {/* Tab content area — keep all tabs mounted (like iOS ContentView) */}
          <div
            className="absolute inset-0"
            style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
          >
            {/* Tasks tab */}
            <div
              className="absolute inset-0 flex flex-col"
              style={{
                opacity: activeTab === 'todos' ? 1 : 0,
                pointerEvents: activeTab === 'todos' ? 'auto' : 'none',
                transition: 'opacity 0.2s ease',
              }}
            >
              {/* Large nav title — matches iOS navigationTitle large display */}
              <div
                className="flex-shrink-0 px-4 flex items-center justify-between"
                style={{ paddingTop: 12, paddingBottom: 4 }}
              >
                <h1
                  style={{
                    fontSize: 34,
                    fontWeight: 700,
                    color: '#fff',
                    letterSpacing: '-0.02em',
                  }}
                >
                  To-Dos
                </h1>
              </div>
              <div className="flex-1 overflow-hidden">
                <TodoTab />
              </div>
            </div>

            {/* Zone tab */}
            <div
              className="absolute inset-0"
              style={{
                opacity: activeTab === 'zone' ? 1 : 0,
                pointerEvents: activeTab === 'zone' ? 'auto' : 'none',
                transition: 'opacity 0.2s ease',
              }}
            >
              <YourZoneTab />
            </div>

            {/* Vision tab */}
            <div
              className="absolute inset-0"
              style={{
                opacity: activeTab === 'vision' ? 1 : 0,
                pointerEvents: activeTab === 'vision' ? 'auto' : 'none',
                transition: 'opacity 0.2s ease',
              }}
            >
              <VisionBoardTab />
            </div>
          </div>

          {/* Tab bar */}
          <TabBar
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab)
            }}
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
