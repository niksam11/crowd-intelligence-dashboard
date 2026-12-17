import { AnimatePresence, motion } from 'framer-motion'
import { BellRing } from 'lucide-react'
import { AlertItem } from '@/components/notifications/AlertItem'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/States'
import { useNotifications } from '@/context/NotificationContext'
import { useNow } from '@/hooks/useNow'

export function RecentAlertsCard({ limit = 6 }: { limit?: number }) {
  const { alerts, setPanelOpen, markRead } = useNotifications()
  const now = useNow(5_000)
  const items = alerts.slice(0, limit)
  return (
    <Card className="flex flex-col p-5 sm:p-6" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.05 }}>
      <CardHeader
        icon={<BellRing className="size-4.5" />}
        title="Live alerts"
        subtitle="Entry & exit movement as it happens."
        actions={<Button size="sm" variant="ghost" onClick={() => setPanelOpen(true)}>View all</Button>}
      />
      <div className="mt-4 -mx-2 flex-1">
        {items.length === 0 ? (
          <EmptyState className="py-8" title="No alerts yet" description="New entry and exit alerts will stream in here in real time." />
        ) : (
          <ul aria-live="polite" className="space-y-0.5">
            <AnimatePresence initial={false}>
              {items.map((a) => (
                <motion.li key={a.eventId} layout initial={{ opacity: 0, x: -12, height: 0 }} animate={{ opacity: 1, x: 0, height: 'auto' }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <AlertItem alert={a} now={now} compact onClick={() => markRead(a.eventId)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </Card>
  )
}
