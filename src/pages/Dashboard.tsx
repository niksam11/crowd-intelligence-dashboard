import { useState } from 'react'
import { DemographicsSection } from '@/components/dashboard/DemographicsSection'
import { HeroSection } from '@/components/dashboard/HeroSection'
import { KpiGrid } from '@/components/dashboard/KpiGrid'
import { LiveZonesCard } from '@/components/dashboard/LiveZonesCard'
import { OccupancyOverview } from '@/components/dashboard/OccupancyOverview'
import { RecentAlertsCard } from '@/components/dashboard/RecentAlertsCard'
import { useSite } from '@/context/SiteContext'
import { useAuth } from '@/hooks/useAuth'
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics'
import { useLiveOccupancy } from '@/hooks/useLiveOccupancy'

export default function Dashboard() {
  const { session } = useAuth()
  const { site } = useSite()
  const [refreshKey, setRefreshKey] = useState(0)
  const metrics = useDashboardMetrics(site, refreshKey)
  const live = useLiveOccupancy(site?.siteId)

  if (!site) return null
  const updatedAt = live?.lastUpdated && metrics.kpis.updatedAt ? Math.max(live.lastUpdated, metrics.kpis.updatedAt) : (metrics.kpis.updatedAt ?? live?.lastUpdated ?? null)

  return (
    <div className="space-y-6">
      <HeroSection
        name={session?.user.name ?? ''}
        site={site}
        updatedAt={updatedAt}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        refreshing={metrics.kpis.isFetching}
      />
      <KpiGrid site={site} metrics={metrics} live={live} />
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(340px,1fr)]">
        <OccupancyOverview site={site} refreshKey={refreshKey} live={live} />
        <div className="grid gap-6 lg:grid-cols-2 2xl:grid-cols-1">
          <LiveZonesCard site={site} live={live} />
          <RecentAlertsCard limit={5} />
        </div>
      </div>
      <DemographicsSection site={site} refreshKey={refreshKey} live={live} />
    </div>
  )
}
