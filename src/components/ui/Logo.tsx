import { cn } from '@/lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} aria-hidden>
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8B7CFF" />
          <stop offset="1" stopColor="#27D9C3" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="#121a2e" stroke="rgba(148,163,214,0.18)" />
      <path d="M8 25c5-9 9-9 12-4s7 5 12-5" fill="none" stroke="url(#lg-a)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="8" cy="25" r="2.8" fill="#8B7CFF" />
      <circle cx="20" cy="20.5" r="2.8" fill="#61A5FF" />
      <circle cx="32" cy="16" r="2.8" fill="#27D9C3" />
    </svg>
  )
}

export function Logo({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <LogoMark />
      {!collapsed && (
        <div className="leading-tight">
          <p className="text-[13px] font-bold tracking-[0.14em] text-fg">CROWD</p>
          <p className="text-[10.5px] font-semibold tracking-[0.24em] text-muted">INTELLIGENCE</p>
        </div>
      )}
    </div>
  )
}
