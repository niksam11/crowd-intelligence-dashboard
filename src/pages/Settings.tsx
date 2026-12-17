import { motion } from 'framer-motion'
import { Bell, Gauge, LogOut, RefreshCw, Shield, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { env } from '@/config/env'
import { usePreferences } from '@/context/PreferencesContext'
import { useSite } from '@/context/SiteContext'
import { useAuth } from '@/hooks/useAuth'
import { useNow } from '@/hooks/useNow'
import { useSocket } from '@/hooks/useSocket'

function Row({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line py-4 first:border-t-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-md">
        <p className="text-[13.5px] font-medium">{title}</p>
        <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>
      </div>
      {children}
    </div>
  )
}

export default function Settings() {
  const { prefs, update } = usePreferences()
  const { session, logout } = useAuth()
  const { sites, site, selectSite } = useSite()
  const { status, socketId, reconnect } = useSocket()
  const now = useNow(15_000)
  const user = session?.user
  const minsLeft = session?.expiresAt ? Math.max(0, Math.round((session.expiresAt - now) / 60_000)) : null

  return (
    <motion.div className="mx-auto max-w-4xl space-y-6" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }}>
      <motion.header variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h1>
        <p className="mt-1.5 text-[14.5px] text-muted">Tune alerts, motion and your workspace. Preferences are saved on this device.</p>
      </motion.header>

      <Card className="p-5 sm:p-6" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
        <CardHeader icon={<Bell className="size-4.5" />} title="Alerts & notifications" />
        <div className="mt-3">
          <Row title="Toast pop-ups" description="Which live alerts for the selected site should pop up on screen. All alerts are still kept in the notification centre.">
            <SegmentedControl label="Toast level" value={prefs.toastLevel} onChange={(v) => update('toastLevel', v)} options={[{ value: 'high', label: 'High only' }, { value: 'medium', label: 'Medium+' }, { value: 'all', label: 'All' }, { value: 'off', label: 'Off' }]} />
          </Row>
          <Row title="Notification centre scope" description="Show alerts for the selected site only, or for every site you can access.">
            <SegmentedControl label="Notification scope" value={prefs.notificationScope} onChange={(v) => update('notificationScope', v)} options={[{ value: 'site', label: 'Selected site' }, { value: 'all', label: 'All sites' }]} />
          </Row>
        </div>
      </Card>

      <Card className="p-5 sm:p-6" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
        <CardHeader icon={<Sparkles className="size-4.5" />} title="Appearance & workspace" />
        <div className="mt-3">
          <Row title="Motion" description="System follows your OS reduced-motion setting. Reduce also pauses the 3D scenes.">
            <SegmentedControl label="Motion preference" value={prefs.motion} onChange={(v) => update('motion', v)} options={[{ value: 'system', label: 'System' }, { value: 'reduce', label: 'Reduce' }, { value: 'full', label: 'Full' }]} />
          </Row>
          <Row title="Active site" description="Analytics, entries and live data are scoped to this site.">
            <select value={site?.siteId ?? ''} onChange={(e) => selectSite(e.target.value)} className="h-10 rounded-xl border border-line bg-ink-800 px-3 text-[13px] outline-none focus:border-violet" aria-label="Active site">
              {sites.map((s) => (
                <option key={s.siteId} value={s.siteId}>{s.name}</option>
              ))}
            </select>
          </Row>
          <Row title="Compact sidebar" description="Collapse the navigation to icons on desktop.">
            <SegmentedControl label="Sidebar" value={prefs.sidebarCollapsed ? 'on' : 'off'} onChange={(v) => update('sidebarCollapsed', v === 'on')} options={[{ value: 'off', label: 'Expanded' }, { value: 'on', label: 'Compact' }]} />
          </Row>
        </div>
      </Card>

      <Card className="p-5 sm:p-6" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
        <CardHeader icon={<Gauge className="size-4.5" />} title="Connection" />
        <dl className="mt-4 grid gap-3 text-[13px] sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-ink-900/40 p-3.5"><dt className="text-muted">API</dt><dd className="mt-1 truncate font-mono text-[12px]">{env.apiBaseUrl}</dd></div>
          <div className="rounded-xl border border-line bg-ink-900/40 p-3.5"><dt className="text-muted">Socket.IO</dt><dd className="mt-1 truncate font-mono text-[12px]">{env.socketUrl}</dd></div>
          <div className="rounded-xl border border-line bg-ink-900/40 p-3.5"><dt className="text-muted">Status</dt><dd className="mt-1 uppercase">{status}</dd></div>
          <div className="rounded-xl border border-line bg-ink-900/40 p-3.5"><dt className="text-muted">Socket session</dt><dd className="mt-1 truncate font-mono text-[12px]">{socketId ?? '—'}</dd></div>
        </dl>
        <Button className="mt-4" size="sm" onClick={reconnect} leftIcon={<RefreshCw className="size-3.5" />}>Reconnect</Button>
      </Card>

      {user && (
        <Card className="p-5 sm:p-6" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
          <CardHeader icon={<Shield className="size-4.5" />} title="Account" />
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar name={user.name} className="size-12 text-sm" />
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-[13px] text-muted">{user.email}</p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge tone="violet" className="capitalize">{user.role}</Badge>
                  {minsLeft != null && <span className="text-[12px] text-subtle">Session expires in {minsLeft} min</span>}
                </div>
              </div>
            </div>
            <Button variant="danger" onClick={() => logout()} leftIcon={<LogOut className="size-4" />}>Sign out</Button>
          </div>
        </Card>
      )}
    </motion.div>
  )
}
