import { motion } from 'framer-motion'
import { Avatar } from '@/components/ui/Avatar'
import { Badge, GenderBadge, severityColor } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import type { EntryRecord } from '@/types/entries'
import { fmt } from '@/utils/dateUtils'
import { formatDwell } from '@/utils/formatters'

function StatusBadge({ record }: { record: EntryRecord }) {
  return record.exitUtc == null ? (
    <Badge tone="teal">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal opacity-70" />
        <span className="relative inline-flex size-1.5 rounded-full bg-teal" />
      </span>
      Inside
    </Badge>
  ) : (
    <Badge tone="neutral" dot>Exited</Badge>
  )
}

function zoneLabel(name: string, siteName: string) {
  return name.replace(siteName, '').trim() || name
}

function TimeCell({ at, tz }: { at: number | null; tz: string }) {
  if (at == null) return <span className="text-subtle">—</span>
  return (
    <span className="tabular">
      <span className="text-fg">{fmt.timeSec(at, tz)}</span>
      <span className="ml-1.5 text-[11.5px] text-subtle">{fmt.day(at, tz)}</span>
    </span>
  )
}

const rowVariants = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }

/** Desktop table + mobile card list for entry/exit sessions. */
export function EntriesTable({ records, tz, siteName, loading, pageSize }: { records: EntryRecord[]; tz: string; siteName: string; loading: boolean; pageSize: number }) {
  const skeletonRows = Math.min(pageSize, 10)
  return (
    <>
      {/* ≥ md: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] border-separate border-spacing-0 text-[13px]">
          <caption className="sr-only">Visitor entry and exit records</caption>
          <thead>
            <tr className="text-left text-[11.5px] tracking-wide text-subtle uppercase">
              {['Visitor', 'Gender', 'Zone', 'Entry time', 'Exit time', 'Dwell time', 'Status'].map((h) => (
                <th key={h} scope="col" className="sticky top-0 border-b border-line bg-ink-850/90 px-4 py-3 font-medium backdrop-blur first:rounded-tl-xl last:rounded-tr-xl">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          {loading && records.length === 0 ? (
            <tbody>
              {Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <td key={j} className="border-b border-line px-4 py-3.5"><Skeleton className="h-4 w-full max-w-[140px]" /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          ) : (
            <motion.tbody key={records[0]?.personId + String(records[0]?.entryUtc)} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.018 } } }}>
              {records.map((r, i) => (
                <motion.tr
                  key={`${r.personId}-${r.entryUtc}`}
                  variants={rowVariants}
                  className={`group transition-colors hover:bg-violet/[0.06] ${i % 2 ? 'bg-white/[0.012]' : ''}`}
                >
                  <td className="border-b border-line px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.personName} className="size-8 text-[11px]" />
                      <span className="font-medium text-fg">{r.personName}</span>
                    </div>
                  </td>
                  <td className="border-b border-line px-4 py-3"><GenderBadge gender={r.gender} /></td>
                  <td className="border-b border-line px-4 py-3">
                    <span className="flex items-center gap-2 text-muted">
                      <span className="size-1.5 rounded-full" style={{ background: severityColor(r.severity) }} />
                      {zoneLabel(r.zoneName, siteName)}
                    </span>
                  </td>
                  <td className="border-b border-line px-4 py-3"><TimeCell at={r.entryUtc} tz={tz} /></td>
                  <td className="border-b border-line px-4 py-3"><TimeCell at={r.exitUtc} tz={tz} /></td>
                  <td className="border-b border-line px-4 py-3 tabular">{r.dwellMinutes == null ? <span className="text-subtle">In progress</span> : formatDwell(r.dwellMinutes)}</td>
                  <td className="border-b border-line px-4 py-3"><StatusBadge record={r} /></td>
                </motion.tr>
              ))}
            </motion.tbody>
          )}
        </table>
      </div>

      {/* < md: cards */}
      <ul className="space-y-3 md:hidden">
        {loading && records.length === 0
          ? Array.from({ length: 5 }).map((_, i) => <li key={i}><Skeleton className="h-28 rounded-2xl" /></li>)
          : records.map((r) => (
              <li key={`${r.personId}-${r.entryUtc}`} className="rounded-2xl border border-line bg-ink-900/40 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={r.personName} />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{r.personName}</p>
                      <p className="truncate text-[12px] text-muted">{zoneLabel(r.zoneName, siteName)}</p>
                    </div>
                  </div>
                  <StatusBadge record={r} />
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
                  <div><dt className="text-subtle">Entry</dt><dd className="tabular">{fmt.time(r.entryUtc, tz)}</dd></div>
                  <div><dt className="text-subtle">Exit</dt><dd className="tabular">{r.exitUtc ? fmt.time(r.exitUtc, tz) : '—'}</dd></div>
                  <div><dt className="text-subtle">Dwell</dt><dd className="tabular">{formatDwell(r.dwellMinutes)}</dd></div>
                </dl>
                <div className="mt-3"><GenderBadge gender={r.gender} /></div>
              </li>
            ))}
      </ul>
    </>
  )
}
