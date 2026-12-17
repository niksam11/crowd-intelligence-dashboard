import { ChevronRight, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { useSite } from '@/context/SiteContext'
import { useNow } from '@/hooks/useNow'
import { fmt } from '@/utils/dateUtils'
import { ConnectionIndicator } from './ConnectionIndicator'
import { PAGE_TITLES } from './navItems'
import { ProfileMenu } from './ProfileMenu'
import { SiteSwitcher } from './SiteSwitcher'

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation()
  const { site } = useSite()
  const now = useNow(60_000)
  const title = PAGE_TITLES[pathname] ?? 'Crowd Intelligence'
  const tz = site?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink-950/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button onClick={onMenu} className="grid size-10 place-items-center rounded-xl border border-line text-muted hover:text-fg lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-[11.5px] text-subtle sm:flex">
            <span>Crowd Intelligence</span>
            <ChevronRight className="size-3" />
            <span className="text-muted">{title}</span>
          </nav>
          <p className="truncate text-[15px] font-semibold sm:text-base">{title}</p>
        </div>
        <div className="hidden xl:block text-right text-[12px] leading-tight text-muted">
          <p className="text-fg">{fmt.fullDate(now, tz)}</p>
          <p>{site ? `${site.name} time` : 'Local time'}</p>
        </div>
        <div className="hidden md:block">
          <SiteSwitcher />
        </div>
        <ConnectionIndicator compact />
        <NotificationBell />
        <ProfileMenu />
      </div>
      <div className="border-t border-line px-4 py-2 md:hidden">
        <SiteSwitcher />
      </div>
    </header>
  )
}
