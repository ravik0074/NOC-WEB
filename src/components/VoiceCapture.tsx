import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, X, ShoppingCart, Dumbbell, Eye, CheckSquare } from 'lucide-react'
import { classifyVoiceInput } from '../utils/keywordClassifier'
import { useTaskStore } from '../store/taskStore'
import { useZoneStore } from '../store/zoneStore'
import { useVisionStore } from '../store/visionStore'
import { haptics } from '../utils/haptics'
import type { VoiceResult, VoiceDestination, TabId } from '../types'

// ─── Web Speech API typings ────────────────────────────────────────────────────
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string
}
interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: SpeechRecognitionEvent) => void) | null
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

function getSpeechRecognition(): SpeechRecognitionInstance | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    (window as unknown as Record<string, unknown>)['SpeechRecognition'] as
      | (new () => SpeechRecognitionInstance)
      | undefined ??
    (window as unknown as Record<string, unknown>)['webkitSpeechRecognition'] as
      | (new () => SpeechRecognitionInstance)
      | undefined
  if (!Ctor) return null
  return new Ctor()
}

const DEST_META: Record<
  VoiceDestination,
  { label: string; color: string; Icon: typeof CheckSquare }
> = {
  task: { label: 'To-Do', color: '#5B9BD5', Icon: CheckSquare },
  groceries: { label: 'Groceries', color: '#48C9B0', Icon: ShoppingCart },
  workout: { label: 'Workout', color: '#5B9BD5', Icon: Dumbbell },
  'vision-quote': { label: 'Vision Board', color: '#F39C12', Icon: Eye },
}

interface Props {
  onClose: () => void
  onNavigate: (tab: TabId) => void
}

type RecordState = 'idle' | 'recording' | 'processing' | 'result'

export function VoiceCapture({ onClose, onNavigate }: Props) {
  const [recordState, setRecordState] = useState<RecordState>('idle')
  const [transcript, setTranscript] = useState('')
  const [result, setResult] = useState<VoiceResult | null>(null)
  const [supported, setSupported] = useState(true)

  const recRef = useRef<SpeechRecognitionInstance | null>(null)
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const addTask = useTaskStore((s) => s.addTask)
  const addZoneItem = useZoneStore((s) => s.addItem)
  const addQuoteTile = useVisionStore((s) => s.addQuoteTile)

  useEffect(() => {
    const rec = getSpeechRecognition()
    if (!rec) {
      setSupported(false)
      return
    }
    recRef.current = rec
  }, [])

  const resetSilence = useCallback(() => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current)
    silenceTimer.current = setTimeout(() => {
      if (recRef.current && recordState === 'recording') {
        recRef.current.stop()
      }
    }, 1800)
  }, [recordState])

  const startRecording = useCallback(() => {
    const rec = recRef.current
    if (!rec) return
    setTranscript('')
    setResult(null)

    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'

    rec.onresult = (e: SpeechRecognitionEvent) => {
      let full = ''
      for (let i = 0; i < e.results.length; i++) {
        full += e.results[i][0].transcript
      }
      setTranscript(full)
      resetSilence()
    }

    rec.onerror = () => {
      setRecordState('idle')
    }

    rec.onend = () => {
      setRecordState((prev) => {
        if (prev === 'recording') {
          return 'processing'
        }
        return prev
      })
    }

    rec.start()
    setRecordState('recording')
    haptics.medium()
    resetSilence()
  }, [resetSilence])

  // When processing state: classify
  useEffect(() => {
    if (recordState === 'processing' && transcript.trim()) {
      const classified = classifyVoiceInput(transcript)
      setResult(classified)
      setRecordState('result')
    } else if (recordState === 'processing' && !transcript.trim()) {
      setRecordState('idle')
    }
  }, [recordState, transcript])

  const stopRecording = useCallback(() => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current)
    if (recRef.current) recRef.current.stop()
  }, [])

  function saveResult(navigate: boolean) {
    if (!result) return
    haptics.success()

    if (result.destination === 'task') {
      addTask(result.cleaned)
      if (navigate) onNavigate('todos')
    } else if (result.destination === 'groceries') {
      addZoneItem({ category: 'groceries', title: result.cleaned, status: 'todo' })
      if (navigate) onNavigate('zone')
    } else if (result.destination === 'workout') {
      addZoneItem({ category: 'workout', title: result.cleaned, status: 'todo' })
      if (navigate) onNavigate('zone')
    } else if (result.destination === 'vision-quote') {
      addQuoteTile(result.cleaned, '#1B2E4A')
      if (navigate) onNavigate('vision')
    }

    onClose()
  }

  const destMeta = result ? DEST_META[result.destination] : null

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 sheet-backdrop"
        style={{ background: 'rgba(0,0,0,0.6)' }}
        onClick={onClose}
      />

      {/* Sheet */}
      <motion.div
        className="relative z-10 rounded-t-3xl flex flex-col"
        style={{
          background: 'rgba(22,34,50,0.97)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderBottom: 'none',
          paddingBottom: 'env(safe-area-inset-bottom, 24px)',
          minHeight: 380,
        }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="rounded-full" style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.2)' }} />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span
              className="inline-block rounded-full"
              style={{ width: 8, height: 8, background: '#F39C12' }}
            />
            <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.7)' }}>
              Keyword mode
            </span>
          </div>
          <motion.button
            onTap={onClose}
            whileTap={{ scale: 0.9 }}
            className="flex items-center justify-center rounded-full"
            style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.08)' }}
          >
            <X size={16} color="rgba(255,255,255,0.7)" />
          </motion.button>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col items-center px-6 gap-6">
          {!supported && (
            <div
              className="rounded-2xl p-4 text-center text-sm"
              style={{ background: 'rgba(231,76,60,0.15)', color: '#E74C3C' }}
            >
              Voice recognition is not supported in this browser. Try Safari on iOS or Chrome on desktop.
            </div>
          )}

          {supported && (
            <>
              {/* Transcript display */}
              <div
                className="w-full rounded-2xl p-4 min-h-[80px] flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <p
                  className="text-center text-base"
                  style={{ color: transcript ? '#fff' : 'rgba(255,255,255,0.35)' }}
                >
                  {transcript || (recordState === 'recording' ? 'Listening...' : 'Tap the mic to start')}
                </p>
              </div>

              {/* Big mic button */}
              <motion.button
                onTap={recordState === 'recording' ? stopRecording : startRecording}
                whileTap={{ scale: 0.94 }}
                disabled={recordState === 'processing'}
                className={`flex items-center justify-center rounded-full ${recordState === 'recording' ? 'mic-active' : ''}`}
                style={{
                  width: 80,
                  height: 80,
                  background:
                    recordState === 'recording'
                      ? 'linear-gradient(135deg, #E74C3C, #C0392B)'
                      : 'linear-gradient(135deg, #5B9BD5, #48C9B0)',
                  boxShadow:
                    recordState === 'recording'
                      ? '0 4px 24px rgba(231,76,60,0.4)'
                      : '0 4px 24px rgba(91,155,213,0.4)',
                }}
              >
                {recordState === 'recording' ? (
                  <MicOff size={32} color="#fff" />
                ) : (
                  <Mic size={32} color="#fff" />
                )}
              </motion.button>

              {/* Result card */}
              <AnimatePresence>
                {recordState === 'result' && result && destMeta && (
                  <motion.div
                    initial={{ opacity: 0, y: 16, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 260 }}
                    className="w-full rounded-2xl p-4"
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: `1px solid ${destMeta.color}40`,
                    }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="flex items-center justify-center rounded-xl"
                        style={{
                          width: 36,
                          height: 36,
                          background: `${destMeta.color}20`,
                        }}
                      >
                        <destMeta.Icon size={18} color={destMeta.color} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{result.cleaned}</p>
                        <p className="text-xs mt-0.5" style={{ color: destMeta.color }}>
                          → {destMeta.label}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => saveResult(true)}
                        className="flex-1 py-3 rounded-xl text-sm font-semibold text-white"
                        style={{ background: destMeta.color }}
                      >
                        Save & Go There
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => saveResult(false)}
                        className="flex-1 py-3 rounded-xl text-sm font-medium"
                        style={{
                          background: 'rgba(255,255,255,0.08)',
                          color: 'rgba(255,255,255,0.7)',
                        }}
                      >
                        Save & Stay
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        <div style={{ height: 16 }} />
      </motion.div>
    </motion.div>
  )
}
