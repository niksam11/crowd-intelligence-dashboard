import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { severityColor, SeverityBadge } from '@/components/ui/Badge'
import { useNotifications, type StoredAlert } from '@/context/NotificationContext'
import { directionLabel } from '@/utils/formatters'
import { DirectionIcon } from './AlertItem'

const TTL = 6_000

function Toast({ alert, onClose, onOpen }: { alert: StoredAlert; onClose: () => void; onOpen: () => void }) {
  const color = severityColor(alert.severity)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const id = window.setTimeout(() => closeRef.current(), TTL)
    return () => window.clearTimeout(id)
  }, [])
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      role="status"
      className="glass-strong pointer-events-auto relative w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl p-4 shadow-2xl"
      style={{ boxShadow: `0 20px 50px -20px ${color}99, inset 0 0 0 1px ${color}33` }}
    >
      <span className="absolute inset-y-0 left-0 w-1" style={{ background: color }} />
      <motion.span className="absolute bottom-0 left-0 h-0.5" style={{ background: color }} initial={{ width: '100%' }} animate={{ width: 0 }} transition={{ duration: TTL / 1000, ease: 'linear' }} />
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ color, background: `${color}1f` }}>
          <DirectionIcon direction={alert.direction} className="size-4.5" />
        </span>
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <p className="flex items-center gap-2 text-[13px] font-semibold">
            {directionLabel(alert.direction)} <SeverityBadge severity={alert.severity} />
          </p>
          <p className="mt-0.5 truncate text-[12.5px] text-muted">
            {alert.personName ?? 'Visitor'} · {alert.zoneName ?? 'Unknown zone'}
          </p>
          {alert.siteName && <p className="truncate text-[11.5px] text-subtle">{alert.siteName}</p>}
        </button>
        <button type="button" onClick={onClose} className="rounded-lg p-1 text-subtle hover:bg-white/5 hover:text-fg" aria-label="Dismiss alert">
          <X className="size-4" />
        </button>
      </div>
    </motion.div>
  )
}

export function ToastViewport() {
  const { toasts, dismissToast, setPanelOpen } = useNotifications()
  return (
    <div className="pointer-events-none fixed top-20 right-4 z-[60] flex flex-col items-end gap-3" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <Toast
            key={t.eventId}
            alert={t}
            onClose={() => dismissToast(t.eventId)}
            onOpen={() => {
              dismissToast(t.eventId)
              setPanelOpen(true)
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
