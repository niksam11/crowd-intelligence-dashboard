import { motion } from 'framer-motion'
import { Footprints, Timer, Users } from 'lucide-react'
import type { useDashboardMetrics } from '@/hooks/useDashboardMetrics'
import type { LiveSiteState } from '@/lib/liveStore'
import type { Site } from '@/types/site'
import { fmt } from '@/utils/dateUtils'
import { formatDwell, formatNumber, percentChange } from '@/utils/formatters'
import { Badge } from '@/components/ui/Badge'
import { MetricCard } from './MetricCard'

type Metrics = ReturnType<typeof useDashboardMetrics>

export function KpiGrid({ site, metrics, live }: { site: Site | null; metrics: Metrics; live: LiveSiteState | undefined }) {
  const { kpis, trend } = metrics
  const k = kpis.data
  const tz = site?.timezone ?? 'UTC'

  // Live occupancy: socket value when available; otherwise the latest hourly average from the API.
  const buckets = k?.occupancyToday ?? []
  const lastBucket = buckets[buckets.length - 1]
  const prevBucket = buckets[buckets.length - 2]
  const liveValue = live?.siteOccupancy ?? null
  const occupancyValue = liveValue ?? lastBucket?.avg ?? null
  const occDelta = liveValue != null && prevBucket ? percentChange(liveValue, prevBucket.avg) : null
  const occSpark = live && live.history.length >= 6 ? live.history.map((p) => p.value) : buckets.map((b) => b.avg)

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      <MetricCard
        title="Live Occupancy"
        icon={<Users className="size-5" />}
        accent="#8b7cff"
        value={occupancyValue}
        format={formatNumber}
        unit="people"
        loading={kpis.isLoading && liveValue == null}
        error={liveValue == null ? kpis.error : null}
        onRetry={kpis.refetch}
        delta={occDelta}
        deltaLabel={
          liveValue != null
            ? prevBucket
              ? `vs ${fmt.time(prevBucket.utc, tz)} hourly avg (${formatNumber(prevBucket.avg)})`
              : 'live from sensors'
            : lastBucket
              ? 'Latest hourly average · waiting for live feed'
              : undefined
        }
        sparkValues={occSpark}
        sparkLabel={live && live.history.length >= 6 ? 'Live occupancy, recent updates' : 'Hourly average occupancy today'}
        pulseKey={live?.updates}
        badge={
          liveValue != null ? (
            <Badge tone="violet">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-violet opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-violet" />
              </span>
              LIVE
            </Badge>
          ) : undefined
        }
        footer={
          live?.genderCount ? (
            <span>
              Inside now · <span className="text-sky">{formatNumber(live.genderCount.male)} male</span> ·{' '}
              <span className="text-coral">{formatNumber(live.genderCount.female)} female</span>
            </span>
          ) : (
            'Updates in real time via Socket.IO'
          )
        }
      />
      <MetricCard
        title="Today's Footfall"
        icon={<Footprints className="size-5" />}
        accent="#27d9c3"
        value={k?.footfallToday ?? null}
        format={formatNumber}
        unit="entries"
        loading={kpis.isLoading}
        error={kpis.error}
        onRetry={kpis.refetch}
        delta={k ? percentChange(k.footfallToday, k.footfallYesterday) : null}
        deltaLabel={k ? `vs ${formatNumber(k.footfallYesterday)} by this time yesterday` : undefined}
        sparkValues={trend.data?.footfall}
        sparkLabel="Daily footfall, last 7 days"
        footer={trend.data ? `7-day trend · today in progress` : 'Counts entry events since local midnight'}
      />
      <MetricCard
        title="Average Dwell Time"
        icon={<Timer className="size-5" />}
        accent="#ffb86b"
        value={k?.dwellToday ?? null}
        format={formatDwell}
        loading={kpis.isLoading}
        error={kpis.error}
        onRetry={kpis.refetch}
        delta={k ? percentChange(k.dwellToday, k.dwellYesterday) : null}
        deltaLabel={k?.dwellYesterday != null ? `vs ${formatDwell(k.dwellYesterday)} yesterday` : undefined}
        sparkValues={trend.data?.dwell}
        sparkLabel="Average dwell time, last 7 days"
        footer={k ? `Based on ${formatNumber(k.dwellRecordsToday)} completed visits today` : 'Completed visits since local midnight'}
      />
    </motion.div>
  )
}
