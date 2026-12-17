import { motion } from 'framer-motion'
import { useId, useMemo } from 'react'
import { useMotionEnabled } from '@/hooks/useMotionEnabled'

/** Lightweight SVG sparkline (no chart library) with a smooth Catmull-Rom curve. */
export function Sparkline({
  values,
  color,
  height = 44,
  className,
  label,
}: {
  values: number[]
  color: string
  height?: number
  className?: string
  label?: string
}) {
  const id = useId().replace(/:/g, '')
  const motionOn = useMotionEnabled()
  const W = 200
  const { line, area, last } = useMemo(() => {
    if (values.length < 2) return { line: '', area: '', last: null as null | [number, number] }
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const pad = 4
    const pts = values.map((v, i) => [
      (i / (values.length - 1)) * W,
      pad + (1 - (v - min) / span) * (height - pad * 2),
    ]) as [number, number][]
    let d = `M${pts[0][0]},${pts[0][1]}`
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i]
      const p1 = pts[i]
      const p2 = pts[i + 1]
      const p3 = pts[i + 2] ?? p2
      const c1x = p1[0] + (p2[0] - p0[0]) / 6
      const c1y = p1[1] + (p2[1] - p0[1]) / 6
      const c2x = p2[0] - (p3[0] - p1[0]) / 6
      const c2y = p2[1] - (p3[1] - p1[1]) / 6
      d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`
    }
    return { line: d, area: `${d} L${W},${height} L0,${height} Z`, last: pts[pts.length - 1] }
  }, [values, height])

  if (!line) return <div style={{ height }} className={className} aria-hidden />

  return (
    <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className={className} style={{ height, width: '100%' }} role="img" aria-label={label}>
      <defs>
        <linearGradient id={`sf-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sf-${id})`} />
      <motion.path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={motionOn ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
      />
      {last && <circle cx={last[0] - 2} cy={last[1]} r={3} fill={color} vectorEffect="non-scaling-stroke" />}
    </svg>
  )
}
