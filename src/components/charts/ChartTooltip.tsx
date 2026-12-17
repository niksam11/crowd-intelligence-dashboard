import type { ReactNode } from 'react'

export interface TooltipRow {
  label: string
  value: ReactNode
  color: string
}

/** Glass tooltip body shared by all Recharts charts. */
export function ChartTooltipCard({ title, rows, footer }: { title: ReactNode; rows: TooltipRow[]; footer?: ReactNode }) {
  return (
    <div className="glass-strong min-w-44 rounded-xl px-3.5 py-3 text-[12.5px] shadow-2xl">
      <p className="mb-2 font-medium text-muted">{title}</p>
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-6">
            <span className="flex items-center gap-2 text-muted">
              <span className="size-2 rounded-full" style={{ background: r.color, boxShadow: `0 0 10px ${r.color}` }} />
              {r.label}
            </span>
            <span className="tabular font-semibold text-fg">{r.value}</span>
          </div>
        ))}
      </div>
      {footer && <div className="mt-2 border-t border-line pt-2 text-[11.5px] text-subtle">{footer}</div>}
    </div>
  )
}

export const axisStyle = {
  stroke: 'transparent',
  tick: { fill: '#64708c', fontSize: 11.5 },
  tickLine: false,
  axisLine: false,
} as const
