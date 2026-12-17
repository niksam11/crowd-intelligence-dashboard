import { AnimatePresence, motion } from 'framer-motion'
import { Building2, Check, ChevronDown } from 'lucide-react'
import { useRef, useState } from 'react'
import { useSite } from '@/context/SiteContext'
import { useDismiss } from '@/hooks/useClickOutside'
import { cn } from '@/lib/cn'

export function SiteSwitcher() {
  const { sites, site, selectSite, isLoading } = useSite()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(ref, open, () => setOpen(false))

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={isLoading || !sites.length}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-10 max-w-[240px] items-center gap-2 rounded-xl border border-line bg-ink-800/60 px-3 text-[13px] transition-colors hover:border-line-strong disabled:opacity-60"
      >
        <Building2 className="size-4 shrink-0 text-teal" />
        <span className="truncate font-medium">{site?.name ?? (isLoading ? 'Loading sites…' : 'Select site')}</span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Sites"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="glass-strong absolute left-0 z-50 mt-2 w-72 rounded-2xl p-1.5 shadow-2xl"
          >
            {sites.map((s) => {
              const active = s.siteId === site?.siteId
              return (
                <li key={s.siteId}>
                  <button
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      selectSite(s.siteId)
                      setOpen(false)
                    }}
                    className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/5', active && 'bg-violet/10')}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{s.name}</span>
                      <span className="block truncate text-[11.5px] text-subtle">
                        {[s.city, s.country].filter(Boolean).join(', ')} · {s.timezone}
                      </span>
                    </span>
                    {active && <Check className="size-4 text-violet" />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
