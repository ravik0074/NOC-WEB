import { useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronDown,
  ChevronRight,
  Trash2,
  Calendar,
  Flag,
  Circle,
  CheckCircle2,
} from 'lucide-react'
import { useTaskStore } from '../store/taskStore'
import { haptics } from '../utils/haptics'
import type { Priority, TaskItem } from '../types'

// ─── Progress Ring ─────────────────────────────────────────────────────────────
function ProgressRing({ total, done }: { total: number; done: number }) {
  const r = 18
  const circ = 2 * Math.PI * r
  const pct = total === 0 ? 0 : done / total
  const offset = circ - pct * circ

  return (
    <svg width={44} height={44} viewBox="0 0 44 44">
      <circle cx={22} cy={22} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
      <circle
        cx={22}
        cy={22}
        r={r}
        fill="none"
        stroke="#48C9B0"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        className="progress-ring-circle"
      />
    </svg>
  )
}

// ─── Priority Pip ─────────────────────────────────────────────────────────────
function PriorityPip({
  priority,
  onCycle,
}: {
  priority: Priority
  onCycle: () => void
}) {
  const color =
    priority === 'high'
      ? '#E74C3C'
      : priority === 'medium'
      ? '#F39C12'
      : 'rgba(255,255,255,0.25)'
  return (
    <motion.button
      onTap={(e) => {
        e.stopPropagation()
        onCycle()
        haptics.light()
      }}
      whileTap={{ scale: 1.4 }}
      className="rounded-full flex-shrink-0"
      style={{ width: 10, height: 10, background: color }}
      aria-label={`Priority: ${priority}`}
    />
  )
}

// ─── Task Row ──────────────────────────────────────────────────────────────────
function TaskRow({
  task,
  onToggle,
  onDelete,
  onCyclePriority,
  onLongPress,
  onDragStart,
  onDragOver,
  onDrop,
}: {
  task: TaskItem
  onToggle: () => void
  onDelete: () => void
  onCyclePriority: () => void
  onLongPress: (task: TaskItem) => void
  onDragStart: () => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: () => void
}) {
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [swipeX, setSwipeX] = useState(0)
  const touchStartX = useRef(0)
  const isSwiping = useRef(false)

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
    isSwiping.current = false
    pressTimer.current = setTimeout(() => {
      haptics.longPress()
      onLongPress(task)
    }, 500)
  }

  function handleTouchMove(e: React.TouchEvent) {
    const dx = e.touches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 8) {
      isSwiping.current = true
      if (pressTimer.current) clearTimeout(pressTimer.current)
    }
    if (dx < 0) {
      setSwipeX(Math.max(dx, -90))
    } else {
      setSwipeX(Math.min(dx, 0))
    }
  }

  function handleTouchEnd() {
    if (pressTimer.current) clearTimeout(pressTimer.current)
    if (swipeX < -60) {
      haptics.medium()
      onDelete()
    } else {
      setSwipeX(0)
    }
  }

  const dueDateStr = task.dueDate
    ? new Date(task.dueDate + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null

  return (
    <div
      className="relative overflow-hidden rounded-xl"
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {/* Delete background — only visible when swiping */}
      {swipeX < 0 && (
        <div
          className="absolute inset-0 flex items-center justify-end pr-5 rounded-xl"
          style={{ background: '#E74C3C' }}
        >
          <Trash2 size={18} color="#fff" />
        </div>
      )}

      {/* Row — fully opaque so delete bg never bleeds through */}
      <div
        className="relative flex items-center gap-3 px-4 py-3 rounded-xl"
        style={{
          background: 'rgb(22,34,50)',
          border: '1px solid rgba(255,255,255,0.07)',
          transform: `translateX(${swipeX}px)`,
          transition: swipeX === 0 ? 'transform 0.25s ease' : 'none',
          touchAction: 'pan-y',
          WebkitUserSelect: 'none',
          userSelect: 'none',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Checkbox */}
        <button
          onClick={(e) => { e.stopPropagation(); haptics.light(); onToggle() }}
          className="flex-shrink-0"
          style={{ WebkitTapHighlightColor: 'transparent', background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
        >
          {task.completed ? (
            <CheckCircle2 size={22} color="#48C9B0" strokeWidth={2} />
          ) : (
            <Circle size={22} color="rgba(255,255,255,0.35)" strokeWidth={1.5} />
          )}
        </button>

        {/* Title */}
        <span
          className="flex-1 text-sm font-medium leading-snug"
          style={{
            color: task.completed ? 'rgba(255,255,255,0.3)' : '#fff',
            textDecoration: task.completed ? 'line-through' : 'none',
            fontSize: 15,
          }}
        >
          {task.title}
        </span>

        {/* Due date */}
        {dueDateStr && !task.completed && (
          <span className="text-xs flex items-center gap-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
            <Calendar size={11} />
            {dueDateStr}
          </span>
        )}

        {/* Priority pip */}
        <PriorityPip priority={task.priority} onCycle={onCyclePriority} />
      </div>
    </div>
  )
}

// ─── Section ───────────────────────────────────────────────────────────────────
function Section({
  title,
  tasks,
  defaultOpen = true,
  onToggle,
  onDelete,
  onCyclePriority,
  onLongPress,
  onDragStart,
  onDragOver,
  onDrop,
}: {
  title: string
  tasks: TaskItem[]
  defaultOpen?: boolean
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onCyclePriority: (id: string, current: Priority) => void
  onLongPress: (task: TaskItem) => void
  onDragStart: (id: string) => void
  onDragOver: (e: React.DragEvent, id: string) => void
  onDrop: (id: string) => void
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="mb-2">
      <motion.button
        className="flex items-center gap-2 w-full px-1 py-2"
        onTap={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.98 }}
      >
        {open ? (
          <ChevronDown size={14} color="rgba(255,255,255,0.4)" />
        ) : (
          <ChevronRight size={14} color="rgba(255,255,255,0.4)" />
        )}
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.4)' }}>
          {title}
        </span>
        <span
          className="ml-1 rounded-full px-1.5 py-0.5 text-xs font-medium"
          style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)' }}
        >
          {tasks.length}
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-2 pb-1">
              {tasks.length === 0 ? (
                <p className="text-xs px-1 py-2" style={{ color: 'rgba(255,255,255,0.25)' }}>
                  Nothing here
                </p>
              ) : (
                tasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={() => onToggle(task.id)}
                    onDelete={() => onDelete(task.id)}
                    onCyclePriority={() => {
                      const next: Priority =
                        task.priority === 'low'
                          ? 'medium'
                          : task.priority === 'medium'
                          ? 'high'
                          : 'low'
                      onCyclePriority(task.id, next)
                    }}
                    onLongPress={onLongPress}
                    onDragStart={() => onDragStart(task.id)}
                    onDragOver={(e) => onDragOver(e, task.id)}
                    onDrop={() => onDrop(task.id)}
                  />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Inline Add Task ───────────────────────────────────────────────────────────
function InlineAddTask({ onAdd }: { onAdd: (title: string) => void }) {
  const [active, setActive] = useState(false)
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function activate() {
    setActive(true)
    // requestAnimationFrame ensures React has painted the input before focusing
    // This is the correct pattern for iOS Safari programmatic focus
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        inputRef.current?.focus()
      })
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
      className="rounded-xl overflow-hidden"
      style={{
        border: `1px solid ${active ? 'rgba(91,155,213,0.45)' : 'rgba(255,255,255,0.07)'}`,
        background: 'rgb(22,34,50)',
        transition: 'border-color 0.2s ease',
        cursor: 'text',
      }}
      onClick={() => { if (!active) activate() }}
    >
      <div className="flex items-center gap-3 px-4" style={{ minHeight: 48 }}>
        <Circle
          size={20}
          color={active ? 'rgba(91,155,213,0.6)' : 'rgba(255,255,255,0.2)'}
          strokeWidth={1.5}
          style={{ flexShrink: 0 }}
        />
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
            className="flex-1 bg-transparent text-white"
            style={{
              border: 'none',
              outline: 'none',
              fontSize: 15,
              fontWeight: 400,
              color: '#fff',
              WebkitAppearance: 'none',
            }}
          />
        ) : (
          <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.28)', userSelect: 'none' }}>
            New to-do...
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Long Press Bottom Sheet ───────────────────────────────────────────────────
function TaskBottomSheet({
  task,
  onClose,
  onSetPriority,
  onSetDueDate,
  onDelete,
}: {
  task: TaskItem
  onClose: () => void
  onSetPriority: (p: Priority) => void
  onSetDueDate: (d: string) => void
  onDelete: () => void
}) {
  const priorities: Priority[] = ['low', 'medium', 'high']
  const priorityColors: Record<Priority, string> = {
    low: 'rgba(255,255,255,0.5)',
    medium: '#F39C12',
    high: '#E74C3C',
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />
      <motion.div
        className="relative z-10 rounded-t-3xl"
        style={{
          background: 'rgba(22,34,50,0.97)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderBottom: 'none',
          paddingBottom: 'env(safe-area-inset-bottom, 24px)',
        }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="rounded-full" style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.2)' }} />
        </div>

        {/* Task title */}
        <div className="px-6 py-3">
          <p className="text-base font-semibold text-white">{task.title}</p>
        </div>

        <div className="h-px mx-6" style={{ background: 'rgba(255,255,255,0.08)' }} />

        {/* Priority */}
        <div className="px-6 py-4">
          <p className="text-xs uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Priority
          </p>
          <div className="flex gap-3">
            {priorities.map((p) => (
              <motion.button
                key={p}
                whileTap={{ scale: 0.94 }}
                onClick={() => { onSetPriority(p); onClose() }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium capitalize"
                style={{
                  background: task.priority === p ? `${priorityColors[p]}25` : 'rgba(255,255,255,0.06)',
                  color: task.priority === p ? priorityColors[p] : 'rgba(255,255,255,0.6)',
                  border: task.priority === p ? `1px solid ${priorityColors[p]}50` : '1px solid transparent',
                }}
              >
                <Flag size={12} className="inline mr-1.5" />
                {p}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Due date */}
        <div className="px-6 pb-4">
          <p className="text-xs uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Due Date
          </p>
          <input
            type="date"
            defaultValue={task.dueDate ?? ''}
            onChange={(e) => onSetDueDate(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm"
            style={{
              background: 'rgba(255,255,255,0.06)',
              color: 'rgba(255,255,255,0.8)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          />
        </div>

        {/* Delete */}
        <div className="px-6 pb-4">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => { haptics.heavy(); onDelete(); onClose() }}
            className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold"
            style={{ background: 'rgba(231,76,60,0.15)', color: '#E74C3C', border: '1px solid rgba(231,76,60,0.3)' }}
          >
            <Trash2 size={16} />
            Delete Task
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Todo Tab ──────────────────────────────────────────────────────────────────
export function TodoTab() {
  const {
    toggleTask,
    deleteTask,
    setPriority,
    setDueDate,
    addTask,
    moveToToday,
    reorderTasks,
    getTodayTasks,
    getBacklogTasks,
    getUpcomingTasks,
    getCompletedTasks,
    tasks,
  } = useTaskStore()

  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null)
  const draggedId = useRef<string | null>(null)

  const todayTasks = getTodayTasks()
  const backlogTasks = getBacklogTasks()
  const upcomingTasks = getUpcomingTasks()
  const completedTasks = getCompletedTasks()
  const totalActive = todayTasks.length + backlogTasks.length + upcomingTasks.length
  const totalAll = totalActive + completedTasks.length
  const remaining = totalActive

  const handleDragStart = useCallback((id: string) => {
    draggedId.current = id
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent, _id: string) => {
    e.preventDefault()
  }, [])

  const handleDrop = useCallback(
    (targetId: string) => {
      if (draggedId.current && draggedId.current !== targetId) {
        // Check if dropping from backlog to today section
        const dragged = tasks.find((t) => t.id === draggedId.current)
        const target = tasks.find((t) => t.id === targetId)
        if (dragged && target) {
          const isFromBacklog = backlogTasks.some((t) => t.id === draggedId.current)
          const isToToday = todayTasks.some((t) => t.id === targetId)
          if (isFromBacklog && isToToday) {
            moveToToday(draggedId.current!)
          } else {
            reorderTasks(draggedId.current!, targetId)
          }
        }
      }
      draggedId.current = null
    },
    [tasks, backlogTasks, todayTasks, moveToToday, reorderTasks]
  )

  return (
    <div
      className="flex flex-col h-full scroll-container"
      style={{ paddingBottom: 'calc(64px + env(safe-area-inset-bottom, 16px) + 8px)' }}
    >
      {/* Stats Strip */}
      <div
        className="flex items-center gap-4 mx-4 mt-4 mb-2 px-5 py-4 rounded-2xl"
        style={{
          background: 'rgba(22,34,50,0.8)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <ProgressRing total={totalAll} done={completedTasks.length} />
        <div>
          <p className="text-2xl font-bold text-white leading-tight">{remaining}</p>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
            {remaining === 1 ? 'task remaining' : 'tasks remaining'}
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-sm font-semibold" style={{ color: '#48C9B0' }}>
            {completedTasks.length}/{totalAll}
          </p>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>done</p>
        </div>
      </div>

      {/* Task sections */}
      <div className="px-4 flex-1">
        {/* Today */}
        <Section
          title="Today"
          tasks={todayTasks}
          defaultOpen
          onToggle={toggleTask}
          onDelete={deleteTask}
          onCyclePriority={setPriority}
          onLongPress={setSelectedTask}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />

        {/* Inline add at bottom of today */}
        <div className="mb-4">
          <InlineAddTask onAdd={addTask} />
        </div>

        <Section
          title="Backlog"
          tasks={backlogTasks}
          defaultOpen
          onToggle={toggleTask}
          onDelete={deleteTask}
          onCyclePriority={setPriority}
          onLongPress={setSelectedTask}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />

        <Section
          title="Upcoming"
          tasks={upcomingTasks}
          defaultOpen
          onToggle={toggleTask}
          onDelete={deleteTask}
          onCyclePriority={setPriority}
          onLongPress={setSelectedTask}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />

        <Section
          title="Completed"
          tasks={completedTasks}
          defaultOpen={false}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onCyclePriority={setPriority}
          onLongPress={setSelectedTask}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />
      </div>

      {/* Bottom sheet */}
      <AnimatePresence>
        {selectedTask && (
          <TaskBottomSheet
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            onSetPriority={(p) => setPriority(selectedTask.id, p)}
            onSetDueDate={(d) => setDueDate(selectedTask.id, d)}
            onDelete={() => deleteTask(selectedTask.id)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
