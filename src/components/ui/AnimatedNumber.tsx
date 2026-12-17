import { animate, useMotionValue } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useMotionEnabled } from '@/hooks/useMotionEnabled'

/** Smoothly tweens between numeric values, writing directly to the DOM (no React re-render per frame). */
export function AnimatedNumber({
  value,
  format,
  className,
  duration = 0.9,
}: {
  value: number
  format: (n: number) => string
  className?: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const mv = useMotionValue(value)
  const motionOn = useMotionEnabled()
  const formatRef = useRef(format)
  formatRef.current = format

  useEffect(() => {
    const unsub = mv.on('change', (v) => {
      if (ref.current) ref.current.textContent = formatRef.current(v)
    })
    return unsub
  }, [mv])

  useEffect(() => {
    if (!motionOn) {
      mv.set(value)
      if (ref.current) ref.current.textContent = formatRef.current(value)
      return
    }
    const controls = animate(mv, value, { duration, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [value, mv, motionOn, duration])

  return (
    <span ref={ref} className={className}>
      {format(mv.get())}
    </span>
  )
}
