import { AnimatePresence, motion } from 'framer-motion'
import { BellOff, CheckCheck, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { EmptyState } from '@/components/ui/States'
import { useNotifications } from '@/context/NotificationContext'
import { usePreferences } from '@/context/PreferencesContext'
import { useSite } from '@/context/SiteContext'
import { useNow } from '@/hooks/useNow'
import { AlertItem } from './AlertItem'

type Filter = 'all' | 'high' | 'medium' | 'low'

export function NotificationPanel() {
  const { alerts, unreadCount, panelOpen, setPanelOpen, markRead, markAllRead, clear } = useNotifications()
  const { prefs, update } = usePreferences()
  const { site } = useSite()
  const [filter, setFilter] = useState<Filter>('all')
  const now = useNow(5_000)
  const closeRef = useRef<HTMLButtonElement>(null)

  const visible = useMemo(() => (filter === 'all' ? alerts : alerts.filter((a) => a.severity === filter)), [alerts, filter])

  useEffect(() => {
    if (!panelOpen) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanelOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panelOpen, setPanelOpen])

  return (
    <AnimatePresence>
      {panelOpen && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-ink-950/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPanelOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
            className="glass-strong fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col shadow-2xl sm:inset-y-3 sm:right-3 sm:rounded-3xl"
            initial={{ x: '105%' }}
            animate={{ x: 0 }}
            exit={{ x: '105%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <header className="border-b border-line p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">Notifications</h2>
                  <p className="text-[12.5px] text-muted">
                    {unreadCount} unread · {prefs.notificationScope === 'site' ? site?.name ?? 'Selected site' : 'All sites'}
                  </p>
                </div>
                <Button ref={closeRef} size="icon" variant="ghost" onClick={() => setPanelOpen(false)} aria-label="Close notifications">
                  <X className="size-5" />
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <SegmentedControl
                  label="Filter by severity"
                  value={filter}
                  onChange={setFilter}
                  options={[{ value: 'all', label: 'All' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }]}
                />
                <SegmentedControl
                  label="Notification scope"
                  value={prefs.notificationScope}
                  onChange={(v) => update('notificationScope', v)}
                  options={[{ value: 'site', label: 'This site' }, { value: 'all', label: 'All sites' }]}
                />
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-2" aria-live="polite">
              {visible.length === 0 ? (
                <EmptyState icon={<BellOff className="size-6" />} title="You're all caught up" description="Real-time alerts from the venue will appear here as they happen." />
              ) : (
                <ul className="space-y-0.5">
                  <AnimatePresence initial={false}>
                    {visible.map((a) => (
                      <motion.li key={a.eventId} layout="position" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
                        <AlertItem alert={a} now={now} onClick={() => markRead(a.eventId)} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            <footer className="flex items-center justify-between gap-2 border-t border-line p-4">
              <Button size="sm" variant="ghost" onClick={markAllRead} disabled={!unreadCount} leftIcon={<CheckCheck className="size-4" />}>
                Mark all read
              </Button>
              <Button size="sm" variant="danger" onClick={clear} disabled={!alerts.length} leftIcon={<Trash2 className="size-4" />}>
                Clear
              </Button>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
