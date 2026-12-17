import { motion } from 'framer-motion'
import { Radio } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps, type TooltipValueType } from 'recharts'
import { axisStyle, ChartTooltipCard } from '@/components/charts/ChartTooltip'
import { RecentAlertsCard } from '@/components/dashboard/RecentAlertsCard'
import { severityColor } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { EmptyState } from '@/components/ui/States'
import { useSite } from '@/context/SiteContext'
import { useLiveOccupancy } from '@/hooks/useLiveOccupancy'
import { useMotionEnabled } from '@/hooks/useMotionEnabled'
import { useSocket } from '@/hooks/useSocket'
import { fmt } from '@/utils/dateUtils'
import { formatNumber } from '@/utils/formatters'

const ZonePulseScene = lazy(() => import('@/components/three/ZonePulseScene'))

export default function LiveMonitoring() {
  const { site } = useSite()
  const live = useLiveOccupancy(site?.siteId)
  const { status } = useSocket()
  const motionOn = useMotionEnabled()
  if (!site) return null
  const tz = site.timezone

  const zones = site.zones.map((z) => ({
    id: z.zoneId,
    name: z.name.replace(site.name, '').trim() || z.name,
    level: z.securityLevel,
    color: severityColor(z.securityLevel),
    occupancy: live?.zones[z.zoneId]?.occupancy ?? null,
    ts: live?.zones[z.zoneId]?.ts ?? null,
  }))

  return (
    <div className="space-y-6">
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-ink-900/50 px-3 py-1 text-[11.5px] text-muted">
            <Radio className="size-3.5 text-coral" /> Real-time · {site.name}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Live Monitoring</h1>
          <p className="mt-1.5 text-[14.5px] text-muted">Every number on this page is pushed by the venue's Socket.IO feed — no polling.</p>
        </div>
        <div className="glass flex items-center gap-6 rounded-2xl px-5 py-3">
          <div>
            <p className="text-[11.5px] text-muted">Inside now</p>
            <p className="tabular text-3xl font-semibold">{live ? <AnimatedNumber value={live.siteOccupancy} format={formatNumber} /> : '—'}</p>
          </div>
          <div className="h-10 w-px bg-line" />
          <div className="text-[12px] text-muted">
            <p>Last update</p>
            <p className="tabular text-fg">{live ? fmt.timeSec(live.lastUpdated, tz) : status === 'connected' ? 'Waiting…' : 'Offline'}</p>
          </div>
        </div>
      </motion.header>

      <Card className="overflow-hidden" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="p-5 sm:p-6">
          <CardHeader title="Zone pulse" subtitle="Column height and swarm density follow each zone's live headcount. Rings flash on every update." />
        </div>
        <div className="relative h-[320px] sm:h-[400px]">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,124,255,0.12),transparent_65%)]" />
          <Suspense fallback={<div className="skeleton absolute inset-6 rounded-2xl opacity-40" />}>
            <ZonePulseScene zones={zones} animate={motionOn} />
          </Suspense>
        </div>
        <ul className="grid gap-px border-t border-line bg-line sm:grid-cols-3">
          {zones.map((z) => (
            <li key={z.id} className="bg-ink-850/90 px-5 py-4">
              <p className="flex items-center gap-2 text-[12.5px] text-muted">
                <span className="size-2 rounded-full" style={{ background: z.color, boxShadow: `0 0 10px ${z.color}` }} />
                {z.name}
              </p>
              <p className="tabular mt-1 text-2xl font-semibold">{z.occupancy == null ? '—' : <AnimatedNumber value={z.occupancy} format={formatNumber} />}</p>
              <p className="text-[11.5px] text-subtle capitalize">
                {z.level} security · {z.ts ? `updated ${fmt.timeSec(z.ts, tz)}` : 'awaiting data'}
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <Card className="p-5 sm:p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <CardHeader title="Occupancy stream" subtitle={`Site headcount over the last ${live?.history.length ?? 0} live updates this session.`} />
          <div className="mt-5 h-[300px]">
            {!live || live.history.length < 2 ? (
              <EmptyState title="Collecting live samples" description="The stream fills in as updates arrive — usually within a few seconds." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={live.history} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                  <XAxis dataKey="ts" type="number" domain={['dataMin', 'dataMax']} tickFormatter={(v: number) => fmt.timeSec(v, tz)} minTickGap={40} {...axisStyle} />
                  <YAxis width={44} domain={['auto', 'auto']} allowDecimals={false} {...axisStyle} />
                  <Tooltip
                    content={(p: TooltipContentProps<TooltipValueType, string | number>) =>
                      p.active && p.payload?.length ? (
                        <ChartTooltipCard title={fmt.timeSec(Number(p.label), tz)} rows={[{ label: 'Inside', value: formatNumber(Number(p.payload[0].value)), color: '#ff6b91' }]} />
                      ) : null
                    }
                  />
                  <Line type="monotone" dataKey="value" stroke="#ff6b91" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
          {live?.genderCount && (
            <div className="mt-4 grid grid-cols-2 gap-3 text-[12.5px]">
              {(['male', 'female'] as const).map((g) => {
                const total = live.genderCount!.male + live.genderCount!.female || 1
                const v = live.genderCount![g]
                const color = g === 'male' ? '#61a5ff' : '#ff6b91'
                return (
                  <div key={g} className="rounded-xl border border-line bg-ink-900/40 px-3.5 py-3">
                    <p className="text-muted capitalize">{g} inside</p>
                    <p className="tabular text-lg font-semibold">{formatNumber(v)} <span className="text-[12px] font-normal text-subtle">{((v / total) * 100).toFixed(0)}%</span></p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <motion.div className="h-full rounded-full" style={{ background: color }} animate={{ width: `${(v / total) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
        <RecentAlertsCard limit={9} />
      </div>
    </div>
  )
}
