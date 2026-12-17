import { motion } from 'framer-motion'
import { Layers } from 'lucide-react'
import { severityColor } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/States'
import type { LiveSiteState } from '@/lib/liveStore'
import type { Site } from '@/types/site'
import { formatNumber } from '@/utils/formatters'

export function LiveZonesCard({ site, live }: { site: Site; live: LiveSiteState | undefined }) {
  const zones = site.zones.map((z) => ({ ...z, occupancy: live?.zones[z.zoneId]?.occupancy ?? null }))
  const max = Math.max(1, ...zones.map((z) => z.occupancy ?? 0))
  const known = zones.some((z) => z.occupancy != null)

  return (
    <Card className="p-5 sm:p-6" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
      <CardHeader icon={<Layers className="size-4.5" />} title="Live zone occupancy" subtitle="People currently inside each zone, pushed over Socket.IO." />
      {!known ? (
        <EmptyState className="py-8" title="Waiting for zone updates" description="Zone counts appear as soon as the live feed reports movement in this site." />
      ) : (
        <ul className="mt-5 space-y-4">
          {zones.map((z) => {
            const color = severityColor(z.securityLevel)
            return (
              <li key={z.zoneId}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[13px]">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="size-2 shrink-0 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
                    <span className="truncate text-fg">{z.name.replace(site.name, '').trim() || z.name}</span>
                    <span className="text-[11px] tracking-wide text-subtle uppercase">{z.securityLevel} security</span>
                  </span>
                  <span className="tabular font-semibold">{z.occupancy == null ? '—' : formatNumber(z.occupancy)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${color}66, ${color})` }}
                    animate={{ width: `${((z.occupancy ?? 0) / max) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
