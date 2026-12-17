import { analyticsApi } from '@/api/analyticsApi'
import type { Site } from '@/types/site'
import { lastNDays, rangeForPreset, yesterdaySamePeriod } from '@/utils/dateUtils'
import { useApiQuery } from './useApiQuery'

export interface KpiSnapshot {
  footfallToday: number
  footfallYesterday: number
  dwellToday: number
  dwellRecordsToday: number
  dwellYesterday: number | null
  /** Today's hourly occupancy buckets (for the live card's baseline + sparkline). */
  occupancyToday: { utc: number; avg: number }[]
}

export interface KpiTrend {
  days: number[]
  footfall: number[]
  dwell: number[]
}

/**
 * Summary metrics for the overview cards. Comparisons are computed from real
 * API calls for the same elapsed window yesterday — nothing is estimated.
 */
export function useDashboardMetrics(site: Site | null, refreshKey: number) {
  const siteId = site?.siteId
  const tz = site?.timezone ?? 'UTC'

  const kpis = useApiQuery<KpiSnapshot>(siteId ? `kpi:${siteId}:${refreshKey}` : null, async (signal) => {
    const now = Date.now()
    const today = { siteId: siteId!, ...rangeForPreset('today', tz, now) }
    const yest = { siteId: siteId!, ...yesterdaySamePeriod(tz, now) }
    const [fT, fY, dT, dY, occ] = await Promise.all([
      analyticsApi.footfall(today, signal),
      analyticsApi.footfall(yest, signal),
      analyticsApi.dwell(today, signal),
      analyticsApi.dwell(yest, signal),
      analyticsApi.occupancy(today, signal),
    ])
    return {
      footfallToday: fT.footfall,
      footfallYesterday: fY.footfall,
      dwellToday: dT.avgDwellMinutes,
      dwellRecordsToday: dT.dwellRecords,
      dwellYesterday: dY.dwellRecords > 0 ? dY.avgDwellMinutes : null,
      occupancyToday: occ.buckets.map((b) => ({ utc: b.utc, avg: b.avg })),
    }
  })

  // 7-day daily trend for the card sparklines (loaded after the headline numbers).
  const trend = useApiQuery<KpiTrend>(siteId && kpis.data ? `trend:${siteId}:${refreshKey}` : null, async (signal) => {
    const days = lastNDays(tz, 7)
    const results = await Promise.all(
      days.map(async (d) => {
        const body = { siteId: siteId!, ...d }
        const [f, dw] = await Promise.all([analyticsApi.footfall(body, signal), analyticsApi.dwell(body, signal)])
        return { day: d.fromUtc, footfall: f.footfall, dwell: dw.avgDwellMinutes }
      }),
    )
    return {
      days: results.map((r) => r.day),
      footfall: results.map((r) => r.footfall),
      dwell: results.map((r) => r.dwell),
    }
  })

  return { kpis, trend }
}
