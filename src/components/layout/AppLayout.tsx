import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { NotificationPanel } from '@/components/notifications/NotificationPanel'
import { ToastViewport } from '@/components/notifications/ToastViewport'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { usePreferences } from '@/context/PreferencesContext'
import { useSite } from '@/context/SiteContext'
import { AmbientBackground } from './AmbientBackground'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppLayout() {
  const { prefs, update } = usePreferences()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const outlet = useOutlet()
  const { site, isLoading, error, retry } = useSite()

  return (
    <div className="flex min-h-dvh">
      <AmbientBackground />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-violet focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Sidebar
        collapsed={prefs.sidebarCollapsed}
        onToggle={() => update('sidebarCollapsed', !prefs.sidebarCollapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main id="main" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {error && !site ? (
            <ErrorState error={error} onRetry={retry} className="min-h-[60vh]" />
          ) : isLoading || !site ? (
            <div className="space-y-6" aria-busy aria-label="Loading workspace">
              <Skeleton className="h-36 w-full rounded-3xl" />
              <div className="grid gap-4 md:grid-cols-3">
                <Skeleton className="h-52 rounded-3xl" />
                <Skeleton className="h-52 rounded-3xl" />
                <Skeleton className="h-52 rounded-3xl" />
              </div>
              <Skeleton className="h-96 w-full rounded-3xl" />
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <ErrorBoundary resetKey={location.pathname}>{outlet}</ErrorBoundary>
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
      <NotificationPanel />
      <ToastViewport />
    </div>
  )
}
