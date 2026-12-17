import { motion } from 'framer-motion'
import { UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps, type TooltipValueType } from 'recharts'
import { analyticsApi } from '@/api/analyticsApi'
import { axisStyle, ChartTooltipCard } from '@/components/charts/ChartTooltip'
import { Card, CardHeader } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { ChartSkeleton, Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { useApiQuery } from '@/hooks/useApiQuery'
import { useMotionEnabled } from '@/hooks/useMotionEnabled'
import type { LiveSiteState } from '@/lib/liveStore'
import type { RangePreset } from '@/types/analytics'
import type { Site } from '@/types/site'
import { fmt, rangeForPreset } from '@/utils/dateUtils'
import { formatDecimal, formatNumber } from '@/utils/formatters'
import { RANGE_OPTIONS, tickFormatter } from './OccupancyOverview'

const MALE = '#61a5ff'
const FEMALE = '#ff6b91'

export function DemographicsSection({ site, refreshKey, live }: { site: Site; refreshKey: number; live: LiveSiteState | undefined }) {
  const [preset, setPreset] = useState<RangePreset>('today')
  const tz = site.timezone
  const motionOn = useMotionEnabled()
  const [activeSlice, setActiveSlice] = useState<number | null>(null)

  const q = useApiQuery(`demo:${site.siteId}:${preset}:${refreshKey}`, (signal) =>
    analyticsApi.demographics({ siteId: site.siteId, ...rangeForPreset(preset, tz) }, signal),
  )
  const buckets = q.data?.buckets

  // The API returns hourly male/female presence; the split is the mean across the period.
  const split = useMemo(() => {
    if (!buckets?.length) return null
    const male = buckets.reduce((s, b) => s + b.male, 0) / buckets.length
    const female = buckets.reduce((s, b) => s + b.female, 0) / buckets.length
    const total = male + female
    if (total <= 0) return null
    return {
      total,
      slices: [
        { name: 'Male', value: male, pct: (male / total) * 100, color: MALE },
        { name: 'Female', value: female, pct: (female / total) * 100, color: FEMALE },
      ],
    }
  }, [buckets])

  const centre = activeSlice != null && split ? split.slices[activeSlice] : null
  const stale = q.isFetching && !!q.data

  return (
    <Card
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="p-5 sm:p-6"
    >
      <CardHeader
        icon={<UsersRound className="size-4.5" />}
        title="Demographics"
        subtitle="Gender distribution of visitors present, and how it shifts hour by hour."
        actions={<SegmentedControl label="Demographics time range" value={preset} onChange={setPreset} options={RANGE_OPTIONS} />}
      />

      {q.error && !q.data ? (
        <ErrorState error={q.error} onRetry={q.refetch} />
      ) : (
        <div className={`mt-6 grid gap-6 transition-opacity lg:grid-cols-[minmax(260px,340px)_1fr] ${stale ? 'opacity-60' : ''}`}>
          {/* Donut */}
          <div className="flex flex-col items-center">
            {q.isLoading ? (
              <Skeleton className="size-56 rounded-full" />
            ) : !split ? (
              <EmptyState title="No demographic data" description="No visitors were recorded in this period." />
            ) : (
              <>
                <div className="relative size-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={split.slices}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="70%"
                        outerRadius="96%"
                        paddingAngle={3}
                        cornerRadius={8}
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                        isAnimationActive={motionOn}
                        animationDuration={900}
                        onMouseEnter={(_, i) => setActiveSlice(i)}
                        onMouseLeave={() => setActiveSlice(null)}
                      >
                        {split.slices.map((s, i) => (
                          <Cell
                            key={s.name}
                            fill={s.color}
                            opacity={activeSlice == null || activeSlice === i ? 1 : 0.35}
                            style={{ filter: activeSlice === i ? `drop-shadow(0 0 12px ${s.color})` : undefined, transition: 'opacity .25s' }}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                    <motion.div key={centre?.name ?? 'total'} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                      <p className="text-[11.5px] tracking-wide text-muted uppercase">{centre ? centre.name : 'Avg. present'}</p>
                      <p className="tabular text-3xl font-semibold text-fg">{centre ? `${centre.pct.toFixed(1)}%` : formatNumber(split.total)}</p>
                      <p className="text-[11.5px] text-subtle">{centre ? `${formatDecimal(centre.value)} people / hr` : 'people per hour'}</p>
                    </motion.div>
                  </div>
                </div>
                <ul className="mt-5 grid w-full grid-cols-2 gap-3">
                  {split.slices.map((s, i) => (
                    <li
                      key={s.name}
                      onMouseEnter={() => setActiveSlice(i)}
                      onMouseLeave={() => setActiveSlice(null)}
                      className="rounded-xl border border-line bg-ink-900/40 px-3.5 py-3 transition-colors hover:border-line-strong"
                    >
                      <p className="flex items-center gap-2 text-[12px] text-muted">
                        <span className="size-2.5 rounded-full" style={{ background: s.color, boxShadow: `0 0 10px ${s.color}` }} />
                        {s.name}
                      </p>
                      <p className="tabular mt-1 text-xl font-semibold">{s.pct.toFixed(1)}%</p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: s.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${s.pct}%` }}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                {live?.genderCount && (
                  <p className="mt-3 text-center text-[12px] text-subtle">
                    Live inside now: <span className="text-sky">{formatNumber(live.genderCount.male)} male</span> ·{' '}
                    <span className="text-coral">{formatNumber(live.genderCount.female)} female</span>
                  </p>
                )}
              </>
            )}
          </div>

          {/* Timeline */}
          <div className="min-w-0">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13px] font-medium text-fg">Male vs Female over time</p>
              <div className="flex items-center gap-4 text-[12px] text-muted">
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: MALE }} />Male</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: FEMALE }} />Female</span>
              </div>
            </div>
            <div className="h-[300px]">
              {q.isLoading ? (
                <ChartSkeleton />
              ) : !buckets?.length ? (
                <EmptyState title="No timeline data" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={buckets} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                    <defs>
                      <linearGradient id="demo-m" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={MALE} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={MALE} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="demo-f" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={FEMALE} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={FEMALE} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="rgba(148,163,214,0.08)" strokeDasharray="3 6" />
                    <XAxis dataKey="utc" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={tickFormatter(preset, tz)} minTickGap={36} {...axisStyle} />
                    <YAxis width={40} {...axisStyle} />
                    <Tooltip
                      cursor={{ stroke: 'rgba(148,163,214,0.35)', strokeDasharray: '4 4' }}
                      content={(p: TooltipContentProps<TooltipValueType, string | number>) => {
                        if (!p.active || !p.payload?.length) return null
                        const m = Number(p.payload.find((x) => x.dataKey === 'male')?.value ?? 0)
                        const f = Number(p.payload.find((x) => x.dataKey === 'female')?.value ?? 0)
                        const t = m + f
                        return (
                          <ChartTooltipCard
                            title={fmt.dateTime(Number(p.label), tz)}
                            rows={[
                              { label: 'Male', value: `${formatDecimal(m)}${t ? ` · ${((m / t) * 100).toFixed(0)}%` : ''}`, color: MALE },
                              { label: 'Female', value: `${formatDecimal(f)}${t ? ` · ${((f / t) * 100).toFixed(0)}%` : ''}`, color: FEMALE },
                            ]}
                            footer="Hourly average presence"
                          />
                        )
                      }}
                    />
                    <Area type="monotone" dataKey="male" stroke={MALE} strokeWidth={2} fill="url(#demo-m)" dot={false} activeDot={{ r: 4 }} isAnimationActive={motionOn} animationDuration={1000} />
                    <Area type="monotone" dataKey="female" stroke={FEMALE} strokeWidth={2} fill="url(#demo-f)" dot={false} activeDot={{ r: 4 }} isAnimationActive={motionOn} animationDuration={1000} animationBegin={150} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
