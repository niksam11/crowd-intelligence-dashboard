import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Minus, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ApiError } from '@/api/errors'
import { Sparkline } from '@/components/charts/Sparkline'
import { Skeleton } from '@/components/ui/Skeleton'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { cn } from '@/lib/cn'
import { formatPercent } from '@/utils/formatters'

export interface MetricCardProps {
  title: string
  icon: ReactNode
  accent: string
  value: number | null
  format: (n: number) => string
  unit?: string
  delta?: number | null
  deltaLabel?: string
  sparkValues?: number[]
  sparkLabel?: string
  footer?: ReactNode
  badge?: ReactNode
  loading?: boolean
  error?: ApiError | null
  onRetry?: () => void
  /** Bumped each time a live update lands, to trigger the pulse animation. */
  pulseKey?: number | string
}

export function MetricCard(props: MetricCardProps) {
  const { title, icon, accent, value, format, unit, delta, deltaLabel, sparkValues, sparkLabel, footer, badge, loading, error, onRetry, pulseKey } = props

  return (
    <motion.article
      variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="glass glow-border group relative overflow-hidden rounded-[var(--radius-card)] p-5 transition-transform duration-300 hover:-translate-y-1"
      style={{ ['--glow' as string]: accent }}
      aria-busy={loading || undefined}
    >
      {/* accent wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
        style={{ background: accent }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="grid size-10 place-items-center rounded-xl border"
            style={{ color: accent, background: `${accent}14`, borderColor: `${accent}33` }}
          >
            {icon}
          </span>
          <h3 className="text-[13.5px] font-medium text-muted">{title}</h3>
        </div>
        {badge}
      </div>

      <div className="relative mt-5 min-h-[72px]">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-4 w-40" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] text-coral">{error.message}</p>
            {onRetry && (
              <button onClick={onRetry} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] text-muted hover:bg-white/5 hover:text-fg">
                <RefreshCw className="size-3.5" /> Retry
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-baseline gap-2">
              <motion.span
                key={pulseKey}
                initial={pulseKey !== undefined ? { textShadow: `0 0 24px ${accent}` } : false}
                animate={{ textShadow: '0 0 0px transparent' }}
                transition={{ duration: 1.2 }}
                className="tabular text-[40px] leading-none font-semibold tracking-tight text-fg"
              >
                {value === null ? '—' : <AnimatedNumber value={value} format={format} />}
              </motion.span>
              {unit && <span className="text-sm text-muted">{unit}</span>}
            </div>
            <div className="mt-3 flex min-h-5 flex-wrap items-center gap-2 text-[12.5px]">
              {delta != null ? <DeltaChip delta={delta} /> : null}
              {deltaLabel && <span className="text-subtle">{deltaLabel}</span>}
            </div>
          </>
        )}
      </div>

      <div className="relative mt-3">
        {sparkValues && sparkValues.length > 1 && !loading ? (
          <Sparkline values={sparkValues} color={accent} label={sparkLabel} />
        ) : (
          <div className="h-11" />
        )}
      </div>
      {footer && <div className="relative mt-2 border-t border-line pt-3 text-[12px] text-subtle">{footer}</div>}
    </motion.article>
  )
}

export function DeltaChip({ delta }: { delta: number }) {
  const flat = Math.abs(delta) < 0.05
  const up = delta > 0
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold tabular',
        flat ? 'bg-white/5 text-muted' : up ? 'bg-teal/10 text-teal' : 'bg-coral/10 text-coral',
      )}
    >
      {flat ? <Minus className="size-3.5" /> : up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
      {formatPercent(delta)}
    </span>
  )
}
