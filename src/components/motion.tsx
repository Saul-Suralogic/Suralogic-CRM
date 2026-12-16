import { useEffect, useRef, useState } from 'react'

// Honour system accessibility preferences for both JS and CSS animations.
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(query.matches)
    query.addEventListener('change', change)
    change()
    return () => query.removeEventListener('change', change)
  }, [])
  return reduced
}

export function AnimatedNumber({ value, format = String }: { value: number; format?: (value: number) => string }) {
  const reduced = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const shown = useRef(value)
  useEffect(() => {
    if (reduced || !Number.isFinite(value)) {
      shown.current = value
      setDisplay(value)
      return
    }
    const start = shown.current
    const delta = value - start
    if (!delta) return
    let frame: number
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / 520)
      shown.current = Math.round(start + delta * (1 - Math.pow(1 - t, 3)))
      setDisplay(shown.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, reduced])
  return <span className="animated-number"><span className="metric-reader-only">{format(value)}</span><span aria-hidden="true">{format(display)}</span></span>
}
