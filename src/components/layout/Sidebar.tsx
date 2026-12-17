import { AnimatePresence, motion } from 'framer-motion'
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Logo } from '@/components/ui/Logo'
import { useNotifications } from '@/context/NotificationContext'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/cn'
import { NAV_ITEMS } from './navItems'

function SidebarBody({ collapsed, onNavigate, onToggle, mobile }: { collapsed: boolean; onNavigate?: () => void; onToggle?: () => void; mobile?: boolean }) {
  const { session, logout } = useAuth()
  const { unreadCount, setPanelOpen } = useNotifications()
  const user = session?.user

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 items-center', collapsed ? 'justify-center px-2' : 'justify-between px-5')}>
        <Logo collapsed={collapsed} />
        {mobile && (
          <button onClick={onNavigate} className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-fg" aria-label="Close menu">
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav aria-label="Main" className="mt-4 flex-1 space-y-1 px-3">
        {!collapsed && <p className="px-3 pb-2 text-[10.5px] font-semibold tracking-[0.18em] text-subtle">WORKSPACE</p>}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const inner = (active: boolean) => (
            <>
              {active && (
                <motion.span
                  layoutId={mobile ? 'nav-active-m' : 'nav-active'}
                  className="absolute inset-0 rounded-xl border border-violet/30 bg-[linear-gradient(90deg,rgba(139,124,255,0.22),rgba(139,124,255,0.04))]"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                />
              )}
              {active && <motion.span layoutId={mobile ? 'nav-bar-m' : 'nav-bar'} className="absolute top-2 bottom-2 -left-3 w-1 rounded-r-full bg-violet shadow-[0_0_12px_#8b7cff]" />}
              <Icon className={cn('relative size-[18px] shrink-0 transition-colors', active ? 'text-violet' : 'text-muted group-hover:text-fg')} />
              {!collapsed && <span className="relative truncate">{item.label}</span>}
              {item.action === 'notifications' && unreadCount > 0 && (
                <span className={cn('relative grid h-5 min-w-5 place-items-center rounded-full bg-coral/90 px-1 text-[10px] font-bold text-white tabular', collapsed ? 'absolute top-1 right-1 h-4 min-w-4' : 'ml-auto')}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </>
          )
          const cls = (active: boolean) =>
            cn(
              'group relative flex h-11 w-full items-center gap-3 rounded-xl text-[13.5px] font-medium transition-colors',
              collapsed ? 'justify-center px-0' : 'px-3',
              active ? 'text-fg' : 'text-muted hover:bg-white/[0.04] hover:text-fg',
            )
          return item.to ? (
            <NavLink key={item.label} to={item.to} onClick={onNavigate} title={collapsed ? item.label : undefined} className={({ isActive }) => cls(isActive)}>
              {({ isActive }) => inner(isActive)}
            </NavLink>
          ) : (
            <button
              key={item.label}
              type="button"
              title={collapsed ? item.label : undefined}
              className={cls(false)}
              onClick={() => {
                onNavigate?.()
                setPanelOpen(true)
              }}
            >
              {inner(false)}
            </button>
          )
        })}
      </nav>

      <div className="space-y-2 p-3">
        {onToggle && (
          <button
            onClick={onToggle}
            className={cn('flex h-10 w-full items-center gap-3 rounded-xl text-[13px] text-muted transition-colors hover:bg-white/[0.04] hover:text-fg', collapsed ? 'justify-center' : 'px-3')}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
            {!collapsed && 'Collapse'}
          </button>
        )}
        {user && (
          <div className={cn('flex items-center gap-3 rounded-2xl border border-line bg-ink-900/50', collapsed ? 'flex-col p-2' : 'p-3')}>
            <Avatar name={user.name} />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{user.name}</p>
                <p className="truncate text-[11.5px] text-subtle">{user.email}</p>
              </div>
            )}
            <button onClick={() => logout()} className="rounded-lg p-2 text-muted transition-colors hover:bg-coral/10 hover:text-coral" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: { collapsed: boolean; onToggle: () => void; mobileOpen: boolean; onMobileClose: () => void }) {
  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 84 : 264 }}
        transition={{ type: 'spring', stiffness: 300, damping: 34 }}
        className="sticky top-0 hidden h-dvh shrink-0 border-r border-line bg-ink-900/70 backdrop-blur-xl lg:block"
      >
        <SidebarBody collapsed={collapsed} onToggle={onToggle} />
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink-950/70 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onMobileClose} />
            <motion.aside
              className="glass-strong fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 36 }}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
            >
              <SidebarBody collapsed={false} onNavigate={onMobileClose} mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
