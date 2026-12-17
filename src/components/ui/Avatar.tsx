import { cn } from '@/lib/cn'
import { hashHue, initials } from '@/utils/formatters'

export function Avatar({ name, className }: { name: string; className?: string }) {
  const hue = hashHue(name)
  return (
    <span
      aria-hidden
      className={cn('grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-semibold text-white ring-1 ring-white/10', className)}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 58%), hsl(${(hue + 50) % 360} 70% 42%))` }}
    >
      {initials(name)}
    </span>
  )
}
