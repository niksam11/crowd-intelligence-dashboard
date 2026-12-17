import { AnimatePresence, motion } from 'framer-motion'
import { RefreshCw } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useDismiss } from '@/hooks/useClickOutside'
import { useSocket } from '@/hooks/useSocket'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { relativeShort } from '@/utils/dateUtils'

const META = {
  connected: { label: 'CONNECTED', color: '#27d9c3' },
  connecting: { label: 'CONNECTING', color: '#61a5ff' },
  reconnecting: { label: 'RECONNECTING', color: '#ffb86b' },
  disconnected: { label: 'DISCONNECTED', color: '#ff6b91' },
} as const

export function ConnectionIndicator({ compact }: { compact?: boolean }) {
  const { status, lastEventAt, lastError, reconnect, reconnectAttempt, socketId } = useSocket()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(ref, open, () => setOpen(false))
  const now = useNow(5_000)
  const m = META[status]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Live connection: ${m.label.toLowerCase()}`}
        className="flex h-10 items-center gap-2 rounded-xl border px-3 text-[11.5px] font-semibold tracking-[0.08em] transition-colors"
        style={{ color: m.color, borderColor: `${m.color}40`, background: `${m.color}12` }}
      >
        <span className="relative flex size-2">
          {status !== 'disconnected' && <span className="absolute inline-flex size-full animate-ping rounded-full opacity-70" style={{ background: m.color }} />}
          <span className="relative inline-flex size-2 rounded-full" style={{ background: m.color }} />
        </span>
        <span className={cn(compact && 'hidden sm:inline')}>{m.label}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="glass-strong absolute right-0 z-50 mt-2 w-72 rounded-2xl p-4 text-[12.5px] shadow-2xl"
          >
            <p className="font-semibold text-fg">Real-time connection</p>
            <dl className="mt-3 space-y-2 text-muted">
              <div className="flex justify-between gap-3"><dt>Status</dt><dd style={{ color: m.color }}>{m.label}</dd></div>
              <div className="flex justify-between gap-3"><dt>Transport</dt><dd className="text-fg">Socket.IO · WebSocket</dd></div>
              <div className="flex justify-between gap-3"><dt>Last event</dt><dd className="text-fg">{lastEventAt ? relativeShort(lastEventAt, now) : '—'}</dd></div>
              {status === 'reconnecting' && reconnectAttempt > 0 && (
                <div className="flex justify-between gap-3"><dt>Attempt</dt><dd className="text-fg">#{reconnectAttempt}</dd></div>
              )}
              {socketId && <div className="flex justify-between gap-3"><dt>Session</dt><dd className="truncate font-mono text-[11px] text-fg">{socketId}</dd></div>}
              {lastError && status !== 'connected' && <p className="rounded-lg bg-coral/10 px-2.5 py-2 text-coral">{lastError}</p>}
            </dl>
            {status !== 'connected' && (
              <Button size="sm" className="mt-3 w-full" onClick={reconnect} leftIcon={<RefreshCw className="size-3.5" />}>
                Reconnect now
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
