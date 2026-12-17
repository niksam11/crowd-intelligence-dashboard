import { AlertTriangle, Inbox, RefreshCw, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ApiError } from '@/api/errors'
import { cn } from '@/lib/cn'
import { Button } from './Button'

export function EmptyState({ title, description, icon, className, action }: { title: string; description?: string; icon?: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-10 text-center', className)}>
      <div className="relative grid size-14 place-items-center rounded-2xl border border-line bg-ink-700/50 text-muted">
        <div className="absolute inset-0 -z-10 rounded-2xl bg-violet/20 blur-xl" />
        {icon ?? <Inbox className="size-6" />}
      </div>
      <div>
        <p className="font-medium text-fg">{title}</p>
        {description && <p className="mt-1 max-w-sm text-[13px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function ErrorState({ error, onRetry, className, compact }: { error: ApiError | null; onRetry?: () => void; className?: string; compact?: boolean }) {
  const offline = error?.kind === 'network' || error?.kind === 'timeout'
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-3 text-center', compact ? 'px-4 py-6' : 'px-6 py-10', className)}>
      <div className="grid size-12 place-items-center rounded-2xl border border-coral/25 bg-coral/10 text-coral">
        {offline ? <WifiOff className="size-5" /> : <AlertTriangle className="size-5" />}
      </div>
      <div>
        <p className="font-medium text-fg">{offline ? 'Connection problem' : "Couldn't load this data"}</p>
        <p className="mt-1 max-w-sm text-[13px] text-muted">{error?.message ?? 'Something went wrong.'}</p>
      </div>
      {onRetry && (
        <Button size="sm" onClick={onRetry} leftIcon={<RefreshCw className="size-3.5" />}>
          Try again
        </Button>
      )}
    </div>
  )
}
