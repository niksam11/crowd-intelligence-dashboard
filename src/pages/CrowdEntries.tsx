import { RefreshCw, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { entriesApi } from '@/api/entriesApi'
import { Pagination } from '@/components/tables/Pagination'
import { EntriesTable } from '@/components/tables/EntriesTable'
import { RANGE_OPTIONS } from '@/components/dashboard/OccupancyOverview'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { useSite } from '@/context/SiteContext'
import { useApiQuery } from '@/hooks/useApiQuery'
import type { RangePreset } from '@/types/analytics'
import { fmt, rangeForPreset } from '@/utils/dateUtils'
import { formatNumber } from '@/utils/formatters'

export default function CrowdEntries() {
  const { site } = useSite()
  const [preset, setPreset] = useState<RangePreset>('today')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  // Freeze `toUtc` per snapshot so pages stay consistent while new visitors keep arriving.
  const [snapshotAt, setSnapshotAt] = useState(() => Date.now())

  const tz = site?.timezone ?? 'UTC'
  const range = site ? rangeForPreset(preset, tz, snapshotAt) : null

  const q = useApiQuery(site && range ? `entries:${site.siteId}:${range.fromUtc}:${range.toUtc}:${page}:${pageSize}` : null, (signal) =>
    entriesApi.list({ siteId: site!.siteId, ...range!, pageNumber: page, pageSize }, signal),
  )

  // Reset to the first page (and take a fresh snapshot) whenever the query scope changes.
  const scope = `${site?.siteId}|${preset}|${pageSize}`
  const [prevScope, setPrevScope] = useState(scope)
  if (scope !== prevScope) {
    setPrevScope(scope)
    setPage(1)
    setSnapshotAt(Date.now())
  }

  const data = q.data
  const records = data?.records ?? []
  const totalPages = Math.max(1, data?.totalPages ?? 1)

  const goTo = (p: number) => {
    setPage(Math.min(Math.max(1, p), totalPages))
    document.getElementById('entries-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (!site) return null

  return (
    <div className="space-y-6">
      <motion.header id="entries-top" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 scroll-mt-24 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-ink-900/50 px-3 py-1 text-[11.5px] text-muted">
            <Users className="size-3.5 text-teal" /> {site.name}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Visitor Activity</h1>
          <p className="mt-1.5 text-[14.5px] text-muted">Monitor visitor entry and exit activity across your venue.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl label="Entries time range" value={preset} onChange={setPreset} options={RANGE_OPTIONS} />
          <Button size="md" onClick={() => { setSnapshotAt(Date.now()); setPage(1) }} leftIcon={<RefreshCw className={`size-4 ${q.isFetching ? 'animate-spin' : ''}`} />}>
            Refresh
          </Button>
        </div>
      </motion.header>

      <Card initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-[12.5px] text-muted">
          <span>
            {data ? (
              <>
                <span className="font-semibold text-fg tabular">{formatNumber(data.totalRecords)}</span> visits
              </>
            ) : (
              'Loading visits…'
            )}
            {range && <span className="text-subtle"> · {fmt.dateTime(range.fromUtc, tz)} → {fmt.dateTime(range.toUtc, tz)} ({fmt.tzAbbr(range.toUtc, tz)})</span>}
          </span>
          {q.isFetching && data && (
            <span className="inline-flex items-center gap-2 text-violet" role="status">
              <span className="size-1.5 animate-pulse rounded-full bg-violet" /> Loading page {formatNumber(page)}…
            </span>
          )}
        </div>

        {q.error && !data ? (
          <ErrorState error={q.error} onRetry={q.refetch} />
        ) : !q.isLoading && records.length === 0 && !q.error ? (
          <EmptyState title="No visitor activity yet" description="No entries were recorded for this period. Try a wider time range." />
        ) : (
          <div className={`relative transition-opacity ${q.isFetching && data ? 'pointer-events-none opacity-50' : ''}`} aria-busy={q.isFetching}>
            <EntriesTable records={records} tz={tz} siteName={site.name} loading={q.isLoading} pageSize={pageSize} />
          </div>
        )}

        {q.error && data && (
          <div role="alert" className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-coral/25 bg-coral/10 px-4 py-3 text-[13px] text-coral">
            Couldn't load page {formatNumber(page)}: {q.error.message}
            <Button size="sm" variant="danger" onClick={q.refetch}>Retry</Button>
          </div>
        )}

        {data && data.totalRecords > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              totalRecords={data.totalRecords}
              pageSize={pageSize}
              onPage={goTo}
              onPageSize={setPageSize}
              disabled={q.isFetching}
            />
          </div>
        )}
      </Card>
    </div>
  )
}
