import { AnimatePresence, motion } from 'framer-motion'
import { Bell } from 'lucide-react'
import { useNotifications } from '@/context/NotificationContext'

export function NotificationBell() {
  const { unreadCount, setPanelOpen, totalReceived } = useNotifications()
  return (
    <button
      type="button"
      onClick={() => setPanelOpen(true)}
      className="relative grid size-10 place-items-center rounded-xl border border-line bg-ink-800/60 text-muted transition-colors hover:border-line-strong hover:text-fg"
      aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
    >
      <motion.span key={totalReceived} animate={totalReceived ? { rotate: [0, -14, 12, -8, 0] } : undefined} transition={{ duration: 0.5 }}>
        <Bell className="size-[18px]" />
      </motion.span>
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[10.5px] font-bold text-white tabular shadow-[0_0_12px_rgba(255,107,145,0.7)]"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}
