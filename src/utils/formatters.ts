const nf = new Intl.NumberFormat('en-US')
const nf1 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

export const formatNumber = (n: number) => nf.format(Math.round(n))
export const formatDecimal = (n: number) => nf1.format(n)
export const formatCompact = (n: number) => (Math.abs(n) >= 10_000 ? compact.format(n) : nf.format(Math.round(n)))

/** 22.15 → "22m 09s", 75.5 → "1h 15m", 0.4 → "24s" */
export function formatDwell(minutes: number | null | undefined): string {
  if (minutes == null || !Number.isFinite(minutes)) return '—'
  const totalSec = Math.round(minutes * 60)
  if (totalSec < 60) return `${totalSec}s`
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  return `${m}m ${String(s).padStart(2, '0')}s`
}

/** Percentage change, or null when it cannot be computed honestly. */
export function percentChange(current: number | null | undefined, previous: number | null | undefined): number | null {
  if (current == null || previous == null || !Number.isFinite(current) || !Number.isFinite(previous)) return null
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}

export function formatPercent(p: number, digits = 1): string {
  const sign = p > 0 ? '+' : p < 0 ? '−' : ''
  return `${sign}${Math.abs(p).toFixed(digits)}%`
}

export function initials(name: string): string {
  const parts = name
    .replace(/^(mr|mrs|ms|miss|dr|prof)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return '?'
  return ((parts[0][0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/** Stable hue per string — used for avatar gradients. */
export function hashHue(input: string): number {
  let h = 0
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0
  return h % 360
}

export function capitalize(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s
}

export function directionLabel(direction: string): string {
  switch (direction) {
    case 'entry':
      return 'Entered venue'
    case 'exit':
      return 'Exited venue'
    case 'zone-entry':
      return 'Entered zone'
    case 'zone-exit':
      return 'Exited zone'
    default:
      return capitalize(direction.replace(/[-_]/g, ' '))
  }
}
