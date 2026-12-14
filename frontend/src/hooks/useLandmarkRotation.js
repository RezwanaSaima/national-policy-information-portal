import { useState, useEffect, useCallback, useRef } from 'react'
import { LANDMARK_FADE_DURATION } from '@/landmarks/landmarks'

/**
 * Module-level timestamp — shared across ALL hook instances on the page.
 * When one rotation fires it stamps here; other instances check this before
 * starting their own transition so hero and sidebar never change simultaneously.
 */
let _lastGlobalTransitionAt = 0

/**
 * Pick a random next index, guaranteed not to equal `currentIndex`.
 * With N landmarks and one excluded slot there are always N-1 options —
 * no shuffling needed; consecutive duplicates are structurally impossible.
 */
function pickNextRandom(count, currentIndex) {
  if (count <= 1) return 0
  // Map [0, count-1) → [0, count) with the current slot removed
  const r = Math.floor(Math.random() * (count - 1))
  return r >= currentIndex ? r + 1 : r
}

/**
 * Manages automatic landmark rotation with opacity crossfade support.
 *
 * Changes from original:
 *   - Advance picks a RANDOM next index (not sequential) with no consecutive repeat.
 *   - A module-level guard prevents simultaneous transitions across instances.
 *   - Manual goTo() still supports direct index navigation (for dot indicators).
 *
 * @param {Array}   landmarks            – Full landmark array (or subset).
 * @param {object}  options
 * @param {number}  options.interval     – Rotation interval in ms (default: 10 000).
 * @param {number}  options.startIndex   – Initial landmark index (default: 0).
 * @param {boolean} options.autoPlay     – Start rotating automatically (default: true).
 */
export function useLandmarkRotation(landmarks, {
  interval   = 10000,
  startIndex = 0,
  autoPlay   = true,
} = {}) {
  const count = landmarks?.length ?? 0
  const clamp = useCallback((i) => count > 0 ? ((i % count) + count) % count : 0, [count])

  const [currentIndex,    setCurrentIndex]    = useState(() => clamp(startIndex))
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isPaused,        setIsPaused]        = useState(false)

  // Refs for reading current values inside timer callbacks without stale closures
  const isPausedRef       = useRef(isPaused)
  const isTransRef        = useRef(isTransitioning)
  const currentIndexRef   = useRef(currentIndex)
  const autoTimerRef      = useRef(null)
  const fadeTimerRef      = useRef(null)

  useEffect(() => { isPausedRef.current     = isPaused       }, [isPaused])
  useEffect(() => { isTransRef.current      = isTransitioning}, [isTransitioning])
  useEffect(() => { currentIndexRef.current = currentIndex   }, [currentIndex])

  // ── Core: begin a crossfade to `next` ────────────────────────────────────
  const transitionTo = useCallback((next) => {
    if (isTransRef.current) return          // already mid-fade
    clearTimeout(fadeTimerRef.current)
    isTransRef.current = true
    _lastGlobalTransitionAt = Date.now()
    setIsTransitioning(true)
    fadeTimerRef.current = setTimeout(() => {
      setCurrentIndex(next)
      setIsTransitioning(false)
      isTransRef.current = false
    }, LANDMARK_FADE_DURATION)
  }, []) // stable: reads refs, writes state

  // ── Public navigation ─────────────────────────────────────────────────────
  const goTo = useCallback((targetIndex) => {
    transitionTo(clamp(targetIndex))
  }, [transitionTo, clamp])

  const goNext = useCallback(() => {
    transitionTo(clamp(pickNextRandom(count, currentIndexRef.current)))
  }, [transitionTo, clamp, count])

  const goPrev = useCallback(() => {
    transitionTo(clamp(currentIndexRef.current - 1))
  }, [transitionTo, clamp])

  // ── Auto-rotation ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!autoPlay || isPaused || count === 0) return

    const fire = () => {
      if (isTransRef.current || isPausedRef.current) return

      // Anti-simultaneous guard: if another instance just started a transition,
      // delay this one until that fade completes + a small buffer.
      const elapsed = Date.now() - _lastGlobalTransitionAt
      const cooldown = LANDMARK_FADE_DURATION + 120
      if (elapsed < cooldown) {
        clearTimeout(autoTimerRef.current)
        autoTimerRef.current = setTimeout(fire, cooldown - elapsed)
        return
      }

      const next = clamp(pickNextRandom(count, currentIndexRef.current))
      transitionTo(next)
    }

    autoTimerRef.current = setTimeout(fire, interval)
    return () => clearTimeout(autoTimerRef.current)
  // currentIndex in deps resets the interval after each rotation fires
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, isPaused, currentIndex, interval, count, clamp, transitionTo])

  // Cleanup on unmount
  useEffect(() => () => {
    clearTimeout(autoTimerRef.current)
    clearTimeout(fadeTimerRef.current)
  }, [])

  return {
    currentIndex,
    currentLandmark: count > 0 ? landmarks[currentIndex] : null,
    isTransitioning,
    isPaused,
    goTo,
    goNext,
    goPrev,
    pause:  () => setIsPaused(true),
    resume: () => setIsPaused(false),
    count,
  }
}
