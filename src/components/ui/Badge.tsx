import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

const tones = {
  violet: 'bg-violet/12 text-[#b4aaff] border-violet/25',
  teal: 'bg-teal/10 text-teal border-teal/25',
  amber: 'bg-amber/10 text-amber border-amber/25',
  coral: 'bg-coral/10 text-coral border-coral/25',
  sky: 'bg-sky/10 text-sky border-sky/25',
  neutral: 'bg-white/5 text-muted border-line',
} as const
export type BadgeTone = keyof typeof tones

export function Badge({ tone = 'neutral', children, className, dot }: { tone?: BadgeTone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap', tones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  )
}

export function severityTone(severity: string): BadgeTone {
  return severity === 'high' ? 'coral' : severity === 'medium' ? 'amber' : severity === 'low' ? 'teal' : 'neutral'
}
export const severityColor = (severity: string) =>
  severity === 'high' ? '#ff6b91' : severity === 'medium' ? '#ffb86b' : severity === 'low' ? '#27d9c3' : '#8d98b2'

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <Badge tone={severityTone(severity)} dot>
      {severity ? severity[0].toUpperCase() + severity.slice(1) : 'Unknown'}
    </Badge>
  )
}

export function GenderBadge({ gender }: { gender?: string | null }) {
  if (!gender) return <span className="text-subtle">—</span>
  const g = gender.toLowerCase()
  return (
    <Badge tone={g === 'male' ? 'sky' : g === 'female' ? 'coral' : 'neutral'}>
      {g === 'male' ? '♂ Male' : g === 'female' ? '♀ Female' : gender}
    </Badge>
  )
}
