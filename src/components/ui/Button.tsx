import { motion, type HTMLMotionProps } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { forwardRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  size?: Size
  loading?: boolean
  leftIcon?: ReactNode
  children?: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'text-white bg-[linear-gradient(135deg,#8b7cff_0%,#6f8bff_50%,#27d9c3_130%)] shadow-[0_10px_30px_-10px_rgba(139,124,255,0.7)] hover:shadow-[0_14px_36px_-10px_rgba(139,124,255,0.9)] hover:brightness-110',
  secondary: 'text-fg bg-ink-700/70 border border-line hover:border-line-strong hover:bg-ink-700',
  ghost: 'text-muted hover:text-fg hover:bg-white/5',
  danger: 'text-coral bg-coral/10 border border-coral/25 hover:bg-coral/15',
}
const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px] rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-12 px-5 text-[15px] rounded-xl gap-2',
  icon: 'size-10 rounded-xl',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', loading, leftIcon, className, children, disabled, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileHover={disabled || loading ? undefined : { y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-[background,box-shadow,border-color,color,filter] duration-200 select-none disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : leftIcon}
      {children}
    </motion.button>
  )
})
