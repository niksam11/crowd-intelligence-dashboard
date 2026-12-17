import { Activity } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps, type TooltipValueType } from 'recharts'
import { analyticsApi } from '@/api/analyticsApi'
import { axisStyle, ChartTooltipCard } from '@/components/charts/ChartTooltip'
import { Card, CardHeader } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { ChartSkeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { useApiQuery } from '@/hooks/useApiQuery'
import { useMotionEnabled } from '@/hooks/useMotionEnabled'
import type { LiveSiteState } from '@/lib/liveStore'
import type { RangePreset } from '@/types/analytics'
import type { Site } from '@/types/site'
import { fmt, rangeForPreset } from '@/utils/dateUtils'
import { formatDecimal, formatNumber } from '@/utils/formatters'

export const RANGE_OPTIONS: { value: RangePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
]

export function tickFormatter(preset: RangePreset, tz: string) {
  return (v: number) => (preset === 'today' ? fmt.time(v, tz) : preset === '7d' ? fmt.weekday(v, tz) : fmt.day(v, tz))
}

export function OccupancyOverview({ site, refreshKey, live }: { site: Site; refreshKey: number; live: LiveSiteState | undefined }) {
  const [preset, setPreset] = useState<RangePreset>('today')
  const tz = site.timezone
  const motionOn = useMotionEnabled()
  const q = useApiQuery(`occ:${site.siteId}:${preset}:${refreshKey}`, (signal) =>
    analyticsApi.occupancy({ siteId: site.siteId, ...rangeForPreset(preset, tz) }, signal),
  )

  const data = q.data?.buckets
  const stats = useMemo(() => {
    if (!data?.length) return null
    let peak = data[0]
    let low = data[0]
    let sum = 0
    for (const b of data) {
      if (b.avg > peak.avg) peak = b
      if (b.avg < low.avg) low = b
      sum += b.avg
    }
    return { peak, low, avg: sum / data.length }
  }, [data])

  const stale = q.isFetching && !!q.data
  const ticks = tickFormatter(preset, tz)

  return (
    <Card
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="p-5 sm:p-6"
    >
      <CardHeader
        icon={<Activity className="size-4.5" />}
        title="Occupancy Overview"
        subtitle="Understand how visitor presence changes over time."
        actions={<SegmentedControl label="Occupancy time range" value={preset} onChange={setPreset} options={RANGE_OPTIONS} />}
      />

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Peak (hourly avg)" value={stats ? formatNumber(stats.peak.avg) : '—'} hint={stats ? fmt.dateTime(stats.peak.utc, tz) : undefined} color="#8b7cff" />
        <Stat label="Average" value={stats ? formatDecimal(stats.avg) : '—'} hint="people present" color="#61a5ff" />
        <Stat label="Lowest" value={stats ? formatNumber(stats.low.avg) : '—'} hint={stats ? fmt.dateTime(stats.low.utc, tz) : undefined} color="#27d9c3" />
        <Stat
          label="Live now"
          value={live ? formatNumber(live.siteOccupancy) : '—'}
          hint={live ? `updated ${fmt.timeSec(live.lastUpdated, tz)}` : 'waiting for socket'}
          color="#ff6b91"
        />
      </dl>

      <div className={`relative mt-5 h-[300px] transition-opacity sm:h-[340px] ${stale ? 'opacity-60' : ''}`}>
        {q.isLoading ? (
          <ChartSkeleton />
        ) : q.error && !q.data ? (
          <ErrorState error={q.error} onRetry={q.refetch} />
        ) : !data?.length ? (
          <EmptyState title="No occupancy data for this period" description="Try a wider time range, or check back once visitors start arriving." />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
              <defs>
                <linearGradient id="occ-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b7cff" stopOpacity={0.45} />
                  <stop offset="60%" stopColor="#61a5ff" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#27d9c3" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="occ-stroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8b7cff" />
                  <stop offset="100%" stopColor="#27d9c3" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(148,163,214,0.08)" strokeDasharray="3 6" />
              <XAxis dataKey="utc" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={ticks} minTickGap={36} {...axisStyle} />
              <YAxis width={44} tickFormatter={(v: number) => formatNumber(v)} domain={['auto', 'auto']} {...axisStyle} />
              <Tooltip
                cursor={{ stroke: 'rgba(139,124,255,0.5)', strokeWidth: 1, strokeDasharray: '4 4' }}
                content={(p: TooltipContentProps<TooltipValueType, string | number>) =>
                  p.active && p.payload?.length ? (
                    <ChartTooltipCard
                      title={fmt.dateTime(Number(p.label), tz)}
                      rows={[{ label: 'Avg. occupancy', value: formatDecimal(Number(p.payload[0].value)), color: '#8b7cff' }]}
                      footer={`Hourly average · ${fmt.tzAbbr(Number(p.label), tz)}`}
                    />
                  ) : null
                }
              />
              {stats && (
                <ReferenceLine
                  y={stats.avg}
                  stroke="rgba(97,165,255,0.45)"
                  strokeDasharray="6 6"
                  label={{ value: `avg ${formatDecimal(stats.avg)}`, position: 'insideTopRight', fill: '#61a5ff', fontSize: 11 }}
                />
              )}
              <Area
                type="monotone"
                dataKey="avg"
                stroke="url(#occ-stroke)"
                strokeWidth={2.5}
                fill="url(#occ-fill)"
                activeDot={{ r: 5, fill: '#8b7cff', stroke: '#080b14', strokeWidth: 2 }}
                dot={false}
                isAnimationActive={motionOn}
                animationDuration={1100}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      <p className="mt-3 text-[11.5px] text-subtle">
        Hourly buckets · times shown in {site.name} local time ({fmt.tzAbbr(Date.now(), tz)})
      </p>
    </Card>
  )
}

function Stat({ label, value, hint, color }: { label: string; value: string; hint?: string; color: string }) {
  return (
    <div className="rounded-xl border border-line bg-ink-900/40 px-3.5 py-3">
      <dt className="flex items-center gap-1.5 text-[11.5px] text-muted">
        <span className="size-1.5 rounded-full" style={{ background: color }} />
        {label}
      </dt>
      <dd className="tabular mt-1 text-lg font-semibold text-fg">{value}</dd>
      {hint && <dd className="truncate text-[11px] text-subtle">{hint}</dd>}
    </div>
  )
}
