import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mic,
  MicOff,
  X,
  ShoppingCart,
  Dumbbell,
  CheckSquare,
  Sparkles,
  ChevronRight,
} from 'lucide-react'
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
      | (new () => SpeechRecognitionInstance) | undefined ??
    (window as unknown as Record<string, unknown>)['webkitSpeechRecognition'] as
      | (new () => SpeechRecognitionInstance) | undefined
  if (!Ctor) return null
  return new Ctor()
}

// ─── Destination metadata ──────────────────────────────────────────────────────
const DEST_META: Record<VoiceDestination, {
  label: string
  color: string
  icon: React.ElementType
  tab: TabId
}> = {
  task: { label: 'To-Do', color: '#5B9BD5', icon: CheckSquare, tab: 'todos' },
  groceries: { label: 'Groceries', color: '#52BE80', icon: ShoppingCart, tab: 'zone' },
  workout: { label: 'Workout', color: '#FF6B6B', icon: Dumbbell, tab: 'zone' },
  'vision-quote': { label: 'Vision Board', color: '#F39C12', icon: Sparkles, tab: 'vision' },
}

// ─── Waveform animation ────────────────────────────────────────────────────────
function Waveform() {
  const delays = [0, 0.1, 0.2, 0.05, 0.15, 0.25, 0.1, 0.2, 0.0, 0.15, 0.05, 0.2]
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 32 }}>
      {delays.map((d, i) => (
        <div
          key={i}
          className="waveform-bar"
          style={{
            width: 3,
            height: '100%',
            background: '#E74C3C',
            borderRadius: 2,
            animationDelay: `${d}s`,
          }}
        />
      ))}
    </div>
  )
}

// ─── Category hint pills ───────────────────────────────────────────────────────
const HINT_PILLS = [
  { label: 'Add a task', color: '#5B9BD5' },
  { label: 'Grocery item', color: '#52BE80' },
  { label: 'Workout', color: '#FF6B6B' },
  { label: 'Vision quote', color: '#F39C12' },
]

interface Props {
  onClose: () => void
  onNavigate: (tab: TabId) => void
}

type RecordState = 'idle' | 'recording' | 'classifying' | 'result'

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
    if (!rec) { setSupported(false); return }
    recRef.current = rec
  }, [])

  const resetSilence = useCallback(() => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current)
    silenceTimer.current = setTimeout(() => {
      if (recRef.current && recordState === 'recording') recRef.current.stop()
    }, 2000)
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
      for (let i = 0; i < e.results.length; i++) full += e.results[i][0].transcript
      setTranscript(full)
      resetSilence()
    }
    rec.onerror = () => setRecordState('idle')
    rec.onend = () => {
      setRecordState((prev) => prev === 'recording' ? 'classifying' : prev)
    }
    rec.start()
    setRecordState('recording')
    haptics.medium()
    resetSilence()
  }, [resetSilence])

  useEffect(() => {
    if (recordState === 'classifying') {
      if (transcript.trim()) {
        const classified = classifyVoiceInput(transcript)
        setResult(classified)
        setRecordState('result')
      } else {
        setRecordState('idle')
      }
    }
  }, [recordState, transcript])

  const stopRecording = useCallback(() => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current)
    if (recRef.current) recRef.current.stop()
  }, [])

  function saveResult(navigate: boolean) {
    if (!result) return
    haptics.success()
    const dest = DEST_META[result.destination]

    if (result.destination === 'task') addTask(result.cleaned)
    else if (result.destination === 'groceries') addZoneItem({ category: 'groceries', title: result.cleaned, status: 'todo' })
    else if (result.destination === 'workout') addZoneItem({ category: 'workout', title: result.cleaned, status: 'todo' })
    else if (result.destination === 'vision-quote') addQuoteTile(result.cleaned, '#1B2E4A')

    if (navigate) onNavigate(dest.tab)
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

      {/* Sheet — 70% height */}
      <motion.div
        className="relative z-10 flex flex-col"
        style={{
          background: 'rgba(22,34,50,0.97)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderBottom: 'none',
          borderRadius: '28px 28px 0 0',
          paddingBottom: 'env(safe-area-inset-bottom, 24px)',
          minHeight: '70vh',
        }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)' }} />
        </div>

        {/* Header: status pill + close */}
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: recordState === 'recording' ? '#E74C3C' : '#F39C12',
              }}
            />
            <span style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>
              Keyword mode
            </span>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <X size={16} color="rgba(255,255,255,0.7)" />
          </motion.button>
        </div>

        {/* Body */}
        <div
          className="flex-1 flex flex-col items-center px-6"
          style={{ gap: 28, paddingTop: 8 }}
        >
          {!supported && (
            <div
              style={{
                borderRadius: 16,
                padding: 16,
                background: 'rgba(231,76,60,0.15)',
                color: '#E74C3C',
                fontSize: 14,
                textAlign: 'center',
                width: '100%',
              }}
            >
              Voice recognition not supported. Try Safari on iOS or Chrome on desktop.
            </div>
          )}

          {supported && (
            <>
              {/* Idle state: prompt + hint pills */}
              <AnimatePresence mode="wait">
                {recordState === 'idle' && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center w-full gap-4"
                  >
                    <p style={{ fontSize: 18, fontWeight: 500, color: 'rgba(255,255,255,0.55)', textAlign: 'center' }}>
                      What's on your mind?
                    </p>
                    {/* Category hint pills */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                      {HINT_PILLS.map((pill) => (
                        <div
                          key={pill.label}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 9999,
                            background: `${pill.color}18`,
                            border: `1px solid ${pill.color}40`,
                            fontSize: 13,
                            fontWeight: 500,
                            color: pill.color,
                          }}
                        >
                          {pill.label}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {recordState === 'recording' && (
                  <motion.div
                    key="recording"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center w-full gap-4"
                  >
                    {/* Live transcript */}
                    <p
                      style={{
                        fontSize: 16,
                        fontWeight: 500,
                        color: transcript ? '#fff' : 'rgba(255,255,255,0.35)',
                        textAlign: 'center',
                        lineHeight: 1.5,
                        minHeight: 48,
                      }}
                    >
                      {transcript || 'Listening...'}
                    </p>
                    {/* Animated waveform */}
                    <Waveform />
                  </motion.div>
                )}

                {recordState === 'classifying' && (
                  <motion.div
                    key="classifying"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center"
                    style={{ height: 80 }}
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        border: '3px solid rgba(91,155,213,0.2)',
                        borderTopColor: '#5B9BD5',
                      }}
                    />
                  </motion.div>
                )}

                {recordState === 'result' && result && destMeta && (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 16, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 260 }}
                    className="w-full"
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: `1px solid ${destMeta.color}40`,
                      borderRadius: 16,
                      padding: 16,
                    }}
                  >
                    {/* Category icon + name */}
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: '50%',
                          background: `${destMeta.color}20`,
                          border: `1px solid ${destMeta.color}40`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <destMeta.icon size={20} color={destMeta.color} strokeWidth={2.2} />
                      </div>
                      <div>
                        <p style={{ fontSize: 13, color: destMeta.color, fontWeight: 500, marginBottom: 2 }}>
                          {destMeta.label}
                        </p>
                        <p style={{ fontSize: 15, fontWeight: 600, color: '#fff' }}>
                          "{result.cleaned}"
                        </p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: 10 }}>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => saveResult(true)}
                        style={{
                          flex: 1,
                          padding: '12px 0',
                          borderRadius: 12,
                          background: destMeta.color,
                          color: '#0D1B2A',
                          fontSize: 14,
                          fontWeight: 700,
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          WebkitTapHighlightColor: 'transparent',
                        }}
                      >
                        Save & Go
                        <ChevronRight size={14} strokeWidth={2.5} />
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => saveResult(false)}
                        style={{
                          flex: 1,
                          padding: '12px 0',
                          borderRadius: 12,
                          background: 'rgba(255,255,255,0.08)',
                          color: 'rgba(255,255,255,0.7)',
                          fontSize: 14,
                          fontWeight: 500,
                          border: 'none',
                          cursor: 'pointer',
                          WebkitTapHighlightColor: 'transparent',
                        }}
                      >
                        Save & Stay
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Mic button — large gradient circle */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* Pulse ring for recording state */}
                <AnimatePresence>
                  {recordState === 'recording' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        position: 'absolute',
                        width: 104,
                        height: 104,
                        borderRadius: '50%',
                        border: '2px solid rgba(231,76,60,0.4)',
                      }}
                      className="mic-pulse-ring"
                    />
                  )}
                </AnimatePresence>

                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={recordState === 'recording' ? stopRecording : startRecording}
                  disabled={recordState === 'classifying'}
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: '50%',
                    background:
                      recordState === 'recording'
                        ? 'linear-gradient(135deg, #E74C3C, #C0392B)'
                        : 'linear-gradient(135deg, #5B9BD5, #48C9B0)',
                    boxShadow:
                      recordState === 'recording'
                        ? '0 6px 28px rgba(231,76,60,0.45)'
                        : '0 6px 28px rgba(91,155,213,0.45)',
                    border: 'none',
                    cursor: recordState === 'classifying' ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    WebkitTapHighlightColor: 'transparent',
                    opacity: recordState === 'classifying' ? 0.5 : 1,
                  }}
                >
                  {recordState === 'recording' ? (
                    <MicOff size={32} color="#fff" strokeWidth={2.2} />
                  ) : (
                    <Mic size={32} color="#fff" strokeWidth={2.2} />
                  )}
                </motion.button>
              </div>
            </>
          )}
        </div>

        <div style={{ height: 20 }} />
      </motion.div>
    </motion.div>
  )
}
