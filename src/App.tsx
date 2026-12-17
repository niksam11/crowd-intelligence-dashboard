import { MotionConfig } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { AppLayout } from '@/components/layout/AppLayout'
import { LogoMark } from '@/components/ui/Logo'
import { AuthProvider } from '@/context/AuthContext'
import { NotificationProvider } from '@/context/NotificationContext'
import { PreferencesProvider, usePreferences } from '@/context/PreferencesContext'
import { SiteProvider } from '@/context/SiteContext'
import { SocketProvider } from '@/context/SocketContext'
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/ProtectedRoute'

const Login = lazy(() => import('@/pages/Login'))
const Dashboard = lazy(() => import('@/pages/Dashboard'))
const CrowdEntries = lazy(() => import('@/pages/CrowdEntries'))
const LiveMonitoring = lazy(() => import('@/pages/LiveMonitoring'))
const Settings = lazy(() => import('@/pages/Settings'))
const NotFound = lazy(() => import('@/pages/NotFound'))

function FullScreenLoader() {
  return (
    <div className="grid min-h-dvh place-items-center" aria-busy aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        <LogoMark className="size-12 animate-pulse" />
        <div className="h-1 w-32 overflow-hidden rounded-full bg-white/5">
          <div className="skeleton h-full w-full" />
        </div>
      </div>
    </div>
  )
}

function MotionRoot({ children }: { children: React.ReactNode }) {
  const { prefs } = usePreferences()
  return <MotionConfig reducedMotion={prefs.motion === 'reduce' ? 'always' : prefs.motion === 'full' ? 'never' : 'user'}>{children}</MotionConfig>
}

export default function App() {
  return (
    <ErrorBoundary>
      <PreferencesProvider>
        <MotionRoot>
          <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
            <AuthProvider>
              <SiteProvider>
                <SocketProvider>
                  <NotificationProvider>
                    <Suspense fallback={<FullScreenLoader />}>
                      <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
                        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                          <Route path="/dashboard" element={<Dashboard />} />
                          <Route path="/entries" element={<CrowdEntries />} />
                          <Route path="/live" element={<LiveMonitoring />} />
                          <Route path="/settings" element={<Settings />} />
                        </Route>
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </NotificationProvider>
                </SocketProvider>
              </SiteProvider>
            </AuthProvider>
          </BrowserRouter>
        </MotionRoot>
      </PreferencesProvider>
    </ErrorBoundary>
  )
}
