import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/utils/formatters'

function pageWindow(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: (number | '…')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push('…')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < total - 1) pages.push('…')
  pages.push(total)
  return pages
}

export const PAGE_SIZES = [10, 25, 50, 100]

export function Pagination({
  page,
  totalPages,
  totalRecords,
  pageSize,
  onPage,
  onPageSize,
  disabled,
}: {
  page: number
  totalPages: number
  totalRecords: number
  pageSize: number
  onPage: (p: number) => void
  onPageSize: (s: number) => void
  disabled?: boolean
}) {
  const from = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalRecords)
  const btn = 'grid size-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-fg disabled:pointer-events-none disabled:opacity-35'

  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-4 sm:flex-row">
      <div className="flex items-center gap-3 text-[12.5px] text-muted">
        <span className="tabular">
          Showing <span className="text-fg">{formatNumber(from)}–{formatNumber(to)}</span> of <span className="text-fg">{formatNumber(totalRecords)}</span>
        </span>
        <label className="flex items-center gap-2">
          <span className="hidden sm:inline">Rows</span>
          <select
            value={pageSize}
            disabled={disabled}
            onChange={(e) => onPageSize(Number(e.target.value))}
            className="h-8 rounded-lg border border-line bg-ink-800 px-2 text-fg outline-none focus:border-violet"
            aria-label="Rows per page"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center gap-1.5">
        <button className={cn(btn, 'hidden sm:grid')} onClick={() => onPage(1)} disabled={disabled || page <= 1} aria-label="First page"><ChevronsLeft className="size-4" /></button>
        <button className={cn(btn, 'flex w-auto items-center gap-1 px-3 text-[12.5px]')} onClick={() => onPage(page - 1)} disabled={disabled || page <= 1} aria-label="Previous page">
          <ChevronLeft className="size-4" /> <span className="hidden sm:inline">Previous</span>
        </button>
        <div className="hidden items-center gap-1 md:flex">
          {pageWindow(page, totalPages).map((p, i) =>
            p === '…' ? (
              <span key={`e${i}`} className="px-1 text-subtle">…</span>
            ) : (
              <button
                key={p}
                onClick={() => onPage(p)}
                disabled={disabled}
                aria-current={p === page ? 'page' : undefined}
                className={cn(
                  'h-9 min-w-9 rounded-lg px-2 text-[12.5px] tabular transition-colors',
                  p === page ? 'border border-violet/40 bg-violet/15 font-semibold text-fg shadow-[0_0_16px_-4px_rgba(139,124,255,0.7)]' : 'text-muted hover:bg-white/5 hover:text-fg',
                )}
              >
                {formatNumber(p)}
              </button>
            ),
          )}
        </div>
        <span className="px-2 text-[12.5px] text-muted tabular md:hidden">
          {formatNumber(page)} / {formatNumber(totalPages)}
        </span>
        <button className={cn(btn, 'flex w-auto items-center gap-1 px-3 text-[12.5px]')} onClick={() => onPage(page + 1)} disabled={disabled || page >= totalPages} aria-label="Next page">
          <span className="hidden sm:inline">Next</span> <ChevronRight className="size-4" />
        </button>
        <button className={cn(btn, 'hidden sm:grid')} onClick={() => onPage(totalPages)} disabled={disabled || page >= totalPages} aria-label="Last page"><ChevronsRight className="size-4" /></button>
      </div>
    </nav>
  )
}
