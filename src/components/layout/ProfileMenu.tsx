import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, LogOut, Settings } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/hooks/useAuth'
import { useDismiss } from '@/hooks/useClickOutside'
import { useNow } from '@/hooks/useNow'

export function ProfileMenu() {
  const { session, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(ref, open, () => setOpen(false))
  const now = useNow(30_000)
  if (!session) return null
  const { user, expiresAt } = session
  const minsLeft = expiresAt ? Math.max(0, Math.round((expiresAt - now) / 60_000)) : null

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-10 items-center gap-2 rounded-xl border border-transparent pr-2 pl-1 transition-colors hover:border-line hover:bg-white/[0.03]"
      >
        <Avatar name={user.name} className="size-8" />
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-32 truncate text-[13px] font-medium">{user.name}</span>
          <span className="block text-[11px] text-subtle capitalize">{user.role}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted md:block" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="glass-strong absolute right-0 z-50 mt-2 w-72 rounded-2xl p-2 shadow-2xl"
          >
            <div className="flex items-center gap-3 rounded-xl p-3">
              <Avatar name={user.name} className="size-11 text-sm" />
              <div className="min-w-0">
                <p className="truncate font-medium">{user.name}</p>
                <p className="truncate text-[12px] text-muted">{user.email}</p>
                <Badge tone="violet" className="mt-1 capitalize">{user.role}</Badge>
              </div>
            </div>
            {minsLeft != null && (
              <p className="mx-3 mb-2 rounded-lg bg-white/[0.03] px-3 py-2 text-[12px] text-muted">
                Session expires in <span className="text-fg tabular">{minsLeft} min</span>
              </p>
            )}
            <div className="border-t border-line pt-1.5">
              <Link role="menuitem" to="/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-muted hover:bg-white/5 hover:text-fg">
                <Settings className="size-4" /> Settings
              </Link>
              <button role="menuitem" onClick={() => logout()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-coral hover:bg-coral/10">
                <LogOut className="size-4" /> Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
