// ─── Web Vibration API Haptic Feedback Wrapper ────────────────────────────────

const supported = typeof navigator !== 'undefined' && 'vibrate' in navigator

export const haptics = {
  /** Light tap — selection feedback */
  light(): void {
    if (!supported) return
    navigator.vibrate(10)
  },

  /** Medium tap — confirmation feedback */
  medium(): void {
    if (!supported) return
    navigator.vibrate(20)
  },

  /** Heavy tap — error or destructive action */
  heavy(): void {
    if (!supported) return
    navigator.vibrate([30, 10, 30])
  },

  /** Success pattern */
  success(): void {
    if (!supported) return
    navigator.vibrate([10, 50, 20])
  },

  /** Error / warning pattern */
  error(): void {
    if (!supported) return
    navigator.vibrate([50, 30, 50, 30, 50])
  },

  /** Long press detected */
  longPress(): void {
    if (!supported) return
    navigator.vibrate(40)
  },
}
