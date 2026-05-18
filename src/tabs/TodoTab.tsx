import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sun,
  Archive,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Trash2,
  Clock,
  FileText,
  Check,
} from 'lucide-react'
import { useTaskStore } from '../store/taskStore'
import { haptics } from '../utils/haptics'
import type { Priority, TaskItem } from '../types'

// ─── Priority pip colors ────────────────────────────────────────────────────────
function priorityColor(p: Priority): string {
  if (p === 'high') return '#E74C3C'
  if (p === 'medium') return '#F39C12'
  return '#48C9B0'
}

function nextPriority(p: Priority): Priority {
  if (p === 'low') return 'medium'
  if (p === 'medium') return 'high'
  return 'low'
}

// ─── Progress Ring ──────────────────────────────────────────────────────────────
function ProgressRing({ total, done }: { total: number; done: number }) {
  const r = 21
  const circ = 2 * Math.PI * r
  const pct = total === 0 ? 0 : done / total
  const offset = circ - pct * circ
  const pctInt = Math.round(pct * 100)

  return (
    <div style={{ position: 'relative', width: 52, height: 52, flexShrink: 0 }}>
      <svg width={52} height={52} viewBox="0 0 52 52" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={26} cy={26} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={5} />
        <circle
          cx={26}
          cy={26}
          r={r}
          fill="none"
          stroke="#48C9B0"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="progress-ring-circle"
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          fontWeight: 700,
          color: '#48C9B0',
        }}
      >
        {pctInt}%
      </div>
    </div>
  )
}

// ─── Stats Strip ───────────────────────────────────────────────────────────────
function StatsStrip({ remaining, completed, total }: { remaining: number; completed: number; total: number }) {
  return (
    <div
      className="flex items-center gap-4 px-5 py-4 mx-4 mt-3"
      style={{
        background: 'rgba(22,34,50,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 18,
      }}
    >
      <div className="flex-1">
        <p style={{ fontSize: 22, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
          {remaining} remaining
        </p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>
          {completed} completed today
        </p>
      </div>
      <ProgressRing total={total} done={completed} />
    </div>
  )
}

// ─── Section Header ────────────────────────────────────────────────────────────
function SectionHeader({
  icon: Icon,
  iconColor,
  label,
  count,
  isOpen,
  onToggle,
}: {
  icon: React.ElementType
  iconColor: string
  label: string
  count: number
  isOpen: boolean
  onToggle: () => void
}) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 w-full px-1"
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        paddingTop: 8,
        paddingBottom: 8,
      }}
    >
      <Icon size={13} color={iconColor} strokeWidth={2.5} style={{ flexShrink: 0 }} />
      <span className="section-label">{label}</span>
      <span
        className="count-badge"
        style={{ background: iconColor, opacity: 0.9 }}
      >
        {count}
      </span>
      <div style={{ flex: 1 }} />
      {isOpen ? (
        <ChevronDown size={12} color="rgba(255,255,255,0.3)" strokeWidth={2.5} />
      ) : (
        <ChevronRight size={12} color="rgba(255,255,255,0.3)" strokeWidth={2.5} />
      )}
    </button>
  )
}

// ─── Task Row ──────────────────────────────────────────────────────────────────
function TaskRow({
  task,
  onToggle,
  onDelete,
  onCyclePriority,
}: {
  task: TaskItem
  onToggle: () => void
  onDelete: () => void
  onCyclePriority: () => void
}) {
  const [swipeX, setSwipeX] = useState(0)
  const [isCompleting, setIsCompleting] = useState(false)
  const touchStartX = useRef(0)
  const isSwiping = useRef(false)

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
    isSwiping.current = false
  }

  function handleTouchMove(e: React.TouchEvent) {
    const dx = e.touches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 8) {
      isSwiping.current = true
    }
    if (dx < 0) {
      setSwipeX(Math.max(dx, -90))
    } else {
      setSwipeX(0)
    }
  }

  function handleTouchEnd() {
    if (swipeX < -60) {
      haptics.medium()
      onDelete()
    } else {
      setSwipeX(0)
    }
  }

  function handleToggle() {
    setIsCompleting(true)
    setTimeout(() => setIsCompleting(false), 300)
    haptics.medium()
    onToggle()
  }

  // Due date label
  const dueDateLabel = task.dueDate
    ? (() => {
        const today = new Date().toISOString().split('T')[0]
        const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
        if (task.dueDate === today) return 'Today'
        if (task.dueDate === tomorrow) return 'Tomorrow'
        return new Date(task.dueDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      })()
    : null

  const isOverdue = task.dueDate && task.dueDate < new Date().toISOString().split('T')[0] && !task.completed

  const isHighPriority = task.priority === 'high' && !task.completed

  return (
    <div className="relative overflow-hidden" style={{ borderRadius: 16 }}>
      {/* Red delete reveal */}
      {swipeX < 0 && (
        <div
          className="absolute inset-0 flex items-center justify-end"
          style={{
            background: '#E74C3C',
            borderRadius: 16,
            paddingRight: 20,
          }}
        >
          <Trash2 size={18} color="#fff" />
        </div>
      )}

      <div
        className="relative flex items-center gap-4"
        style={{
          background: 'rgb(22,34,50)',
          border: isHighPriority
            ? '1px solid rgba(231,76,60,0.25)'
            : '1px solid rgba(255,255,255,0.07)',
          borderRadius: 16,
          padding: '13px 16px',
          transform: `translateX(${swipeX}px)`,
          transition: swipeX === 0 ? 'transform 0.25s ease' : 'none',
          touchAction: 'pan-y',
          WebkitUserSelect: 'none',
          userSelect: 'none',
          opacity: task.completed ? 0.65 : 1,
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Completion circle */}
        <button
          onClick={(e) => { e.stopPropagation(); handleToggle() }}
          style={{
            flexShrink: 0,
            WebkitTapHighlightColor: 'transparent',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            width: 26,
            height: 26,
          }}
        >
          <motion.div
            animate={{ scale: isCompleting ? 1.25 : 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              border: task.completed ? 'none' : '2px solid rgba(255,255,255,0.25)',
              background: task.completed ? '#48C9B0' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {task.completed && <Check size={12} color="#0D1B2A" strokeWidth={3} />}
          </motion.div>
        </button>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              fontSize: 16,
              fontWeight: 500,
              color: task.completed ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.92)',
              textDecoration: task.completed ? 'line-through' : 'none',
              textDecorationColor: 'rgba(255,255,255,0.3)',
              lineHeight: 1.3,
              marginBottom: dueDateLabel || task.notes ? 4 : 0,
            }}
          >
            {task.title}
          </p>

          {/* Metadata row */}
          {(dueDateLabel || task.notes) && (
            <div className="flex items-center gap-2">
              {dueDateLabel && (
                <div
                  className="flex items-center gap-1"
                  style={{
                    color: isOverdue ? 'rgba(231,76,60,0.85)' : 'rgba(255,255,255,0.38)',
                    fontSize: 11,
                  }}
                >
                  <Clock size={10} strokeWidth={2} />
                  <span>{dueDateLabel}</span>
                </div>
              )}
              {task.notes && (
                <FileText size={10} color="rgba(255,255,255,0.3)" strokeWidth={2} />
              )}
            </div>
          )}
        </div>

        {/* Priority pip */}
        {!task.completed && (
          <button
            onClick={(e) => { e.stopPropagation(); haptics.light(); onCyclePriority() }}
            style={{
              flexShrink: 0,
              WebkitTapHighlightColor: 'transparent',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: `${priorityColor(task.priority)}33`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: priorityColor(task.priority),
                }}
              />
            </div>
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Inline Add Task Row ───────────────────────────────────────────────────────
function InlineAddTaskRow({ onAdd }: { onAdd: (title: string) => void }) {
  const [active, setActive] = useState(false)
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function activate() {
    setActive(true)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { inputRef.current?.focus() })
    })
  }

  function submit() {
    const trimmed = text.trim()
    if (trimmed) {
      onAdd(trimmed)
      haptics.success()
    }
    setText('')
    setActive(false)
  }

  return (
    <div
      onClick={() => { if (!active) activate() }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '13px 16px',
        background: 'rgba(22,34,50,0.5)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid ${active ? 'rgba(91,155,213,0.4)' : 'rgba(255,255,255,0.05)'}`,
        borderRadius: 16,
        cursor: 'text',
        transition: 'border-color 0.2s ease',
      }}
    >
      {/* Circle */}
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: '50%',
          border: `2px solid ${active ? 'rgba(91,155,213,0.6)' : 'rgba(255,255,255,0.15)'}`,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'border-color 0.2s ease',
        }}
      >
        {active && (
          <span style={{ color: 'rgba(91,155,213,0.8)', fontSize: 11, fontWeight: 700 }}>+</span>
        )}
      </div>

      {active ? (
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); submit() }
            if (e.key === 'Escape') { setActive(false); setText('') }
          }}
          onBlur={submit}
          placeholder="New to-do..."
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: 16,
            fontWeight: 500,
            color: '#fff',
            WebkitAppearance: 'none',
          }}
        />
      ) : (
        <span style={{ fontSize: 16, fontWeight: 500, color: 'rgba(255,255,255,0.28)', userSelect: 'none' }}>
          New to-do...
        </span>
      )}
    </div>
  )
}

// ─── Task Section ──────────────────────────────────────────────────────────────
function TaskSection({
  icon,
  iconColor,
  label,
  tasks,
  defaultOpen,
  onToggle,
  onDelete,
  onCyclePriority,
}: {
  icon: React.ElementType
  iconColor: string
  label: string
  tasks: TaskItem[]
  defaultOpen: boolean
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onCyclePriority: (id: string, p: Priority) => void
}) {
  const [open, setOpen] = useState(defaultOpen)

  function toggleOpen() {
    haptics.light()
    setOpen((v) => !v)
  }

  return (
    <div>
      <SectionHeader
        icon={icon}
        iconColor={iconColor}
        label={label}
        count={tasks.length}
        isOpen={open}
        onToggle={toggleOpen}
      />
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 4, paddingTop: 4 }}>
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                >
                  <TaskRow
                    task={task}
                    onToggle={() => { haptics.light(); onToggle(task.id) }}
                    onDelete={() => onDelete(task.id)}
                    onCyclePriority={() => onCyclePriority(task.id, nextPriority(task.priority))}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Todo Tab ──────────────────────────────────────────────────────────────────
export function TodoTab() {
  const {
    toggleTask,
    deleteTask,
    setPriority,
    addTask,
    getTodayTasks,
    getBacklogTasks,
    getUpcomingTasks,
    getCompletedTasks,
    tasks,
  } = useTaskStore()

  const todayTasks = getTodayTasks()
  const backlogTasks = getBacklogTasks()
  const upcomingTasks = getUpcomingTasks()
  const completedTasks = getCompletedTasks()
  const totalActive = todayTasks.length + backlogTasks.length + upcomingTasks.length
  const totalAll = totalActive + completedTasks.length

  const hasAny = tasks.length > 0

  return (
    <div
      className="flex flex-col h-full scroll-container"
      style={{ paddingBottom: 'calc(64px + env(safe-area-inset-bottom, 16px) + 16px)' }}
    >
      {/* Stats strip — only when tasks exist */}
      {hasAny && (
        <StatsStrip
          remaining={totalActive}
          completed={completedTasks.length}
          total={totalAll}
        />
      )}

      {/* Sections */}
      <div
        style={{
          padding: '8px 16px 0 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          marginTop: hasAny ? 8 : 16,
        }}
      >
        {/* Today section */}
        {todayTasks.length > 0 && (
          <TaskSection
            icon={Sun}
            iconColor="#5B9BD5"
            label="TODAY"
            tasks={todayTasks}
            defaultOpen
            onToggle={toggleTask}
            onDelete={deleteTask}
            onCyclePriority={setPriority}
          />
        )}

        {/* Inline add row — always under Today */}
        <div style={{ paddingTop: todayTasks.length > 0 ? 4 : 0, paddingBottom: 12 }}>
          <InlineAddTaskRow onAdd={addTask} />
        </div>

        {/* Backlog */}
        {backlogTasks.length > 0 && (
          <TaskSection
            icon={Archive}
            iconColor="#F39C12"
            label="BACKLOG"
            tasks={backlogTasks}
            defaultOpen
            onToggle={toggleTask}
            onDelete={deleteTask}
            onCyclePriority={setPriority}
          />
        )}

        {/* Upcoming */}
        {upcomingTasks.length > 0 && (
          <TaskSection
            icon={Calendar}
            iconColor="#F39C12"
            label="UPCOMING"
            tasks={upcomingTasks}
            defaultOpen
            onToggle={toggleTask}
            onDelete={deleteTask}
            onCyclePriority={setPriority}
          />
        )}

        {/* Completed — starts collapsed */}
        {completedTasks.length > 0 && (
          <TaskSection
            icon={CheckCircle2}
            iconColor="#48C9B0"
            label="COMPLETED"
            tasks={completedTasks}
            defaultOpen={false}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onCyclePriority={setPriority}
          />
        )}

        {/* Bottom breathing room */}
        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
