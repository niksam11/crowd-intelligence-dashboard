import { motion, type HTMLMotionProps } from 'framer-motion'
import { forwardRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface CardProps extends HTMLMotionProps<'section'> {
  glow?: string
  interactive?: boolean
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { className, glow, interactive, style, children, ...rest },
  ref,
) {
  return (
    <motion.section
      ref={ref}
      className={cn(
        'glass relative rounded-[var(--radius-card)]',
        interactive && 'glow-border transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5',
        className,
      )}
      style={{ ...(glow ? { ['--glow' as string]: glow } : {}), ...style }}
      {...rest}
    >
      {children}
    </motion.section>
  )
})

export function CardHeader({
  title,
  subtitle,
  icon,
  actions,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-ink-700/60 text-violet">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold tracking-tight text-fg">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
