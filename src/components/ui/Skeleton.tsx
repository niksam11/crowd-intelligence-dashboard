import { cn } from '@/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('skeleton', className)} />
}

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('relative flex h-full flex-col justify-end gap-3 overflow-hidden', className)} aria-busy aria-label="Loading chart">
      <div className="absolute inset-0 flex flex-col justify-between py-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-px w-full bg-line" />
        ))}
      </div>
      <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="relative h-2/3 w-full opacity-40">
        <path d="M0 90 C 60 60, 90 100, 140 70 S 230 30, 280 55 S 360 40, 400 20 L 400 120 L 0 120 Z" className="skeleton" fill="rgb(60 74 112 / 0.5)" />
      </svg>
    </div>
  )
}
