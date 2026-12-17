import { DoorClosed, DoorOpen, LogIn, LogOut } from 'lucide-react'
import { severityColor, SeverityBadge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import type { StoredAlert } from '@/context/NotificationContext'
import { relativeShort } from '@/utils/dateUtils'
import { directionLabel } from '@/utils/formatters'

export function DirectionIcon({ direction, className }: { direction: string; className?: string }) {
  const Icon = direction === 'entry' ? DoorOpen : direction === 'exit' ? DoorClosed : direction === 'zone-entry' ? LogIn : LogOut
  return <Icon className={className} aria-hidden />
}

export function AlertItem({ alert, now, onClick, compact }: { alert: StoredAlert; now: number; onClick?: () => void; compact?: boolean }) {
  const color = severityColor(alert.severity)
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.04]',
        !alert.read && 'bg-white/[0.025]',
      )}
    >
      <span className="relative mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border" style={{ color, borderColor: `${color}40`, background: `${color}14` }}>
        <DirectionIcon direction={alert.direction} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-[13px] font-medium text-fg">{alert.personName ?? 'Unknown visitor'}</span>
          <span className="shrink-0 text-[11px] text-subtle tabular">{relativeShort(alert.ts, now)}</span>
        </span>
        <span className="block truncate text-[12px] text-muted">
          {directionLabel(alert.direction)}
          {alert.zoneName ? ` · ${alert.zoneName.replace(alert.siteName ?? '', '').trim() || alert.zoneName}` : ''}
        </span>
        {!compact && (
          <span className="mt-1.5 flex flex-wrap items-center gap-2">
            <SeverityBadge severity={alert.severity} />
            {alert.siteName && <span className="truncate text-[11.5px] text-subtle">{alert.siteName}</span>}
          </span>
        )}
      </span>
      {!alert.read && <span className="mt-2 size-2 shrink-0 rounded-full bg-violet shadow-[0_0_8px_#8b7cff]" aria-label="Unread" />}
    </button>
  )
}
