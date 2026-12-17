import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, AlertTriangle, ArrowRight, Eye, EyeOff, Info, Lock, Mail, Radio, Users } from 'lucide-react'
import { lazy, Suspense, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { ApiError } from '@/api/errors'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { useAuth } from '@/hooks/useAuth'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useMotionEnabled } from '@/hooks/useMotionEnabled'
import { cn } from '@/lib/cn'

const CrowdFlowScene = lazy(() => import('@/components/three/CrowdFlowScene'))

const schema = z.object({
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean(),
})
type FormValues = z.infer<typeof schema>

const FEATURES = [
  { icon: Users, label: 'Live occupancy', color: '#8b7cff' },
  { icon: Activity, label: 'Footfall & dwell', color: '#27d9c3' },
  { icon: Radio, label: 'Real-time alerts', color: '#ff6b91' },
]

export default function Login() {
  const { login, notice, clearNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [capsLock, setCapsLock] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const motionOn = useMotionEnabled()
  const ids = { email: useId(), password: useId(), err: useId() }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: true }, mode: 'onTouched' })

  const onSubmit = handleSubmit(async ({ email, password, remember }) => {
    setServerError(null)
    clearNotice()
    try {
      await login(email, password, remember)
      navigate(from && from !== '/login' ? from : '/dashboard', { replace: true })
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Sign in failed. Please try again.')
    }
  })

  const fieldCls = (invalid: boolean) =>
    cn(
      'peer h-12 w-full rounded-xl border bg-ink-950/60 pr-11 pl-11 text-[14.5px] text-fg placeholder:text-subtle outline-none transition-[border-color,box-shadow]',
      invalid
        ? 'border-coral/60 focus:shadow-[0_0_0_4px_rgba(255,107,145,0.15)]'
        : 'border-line-strong hover:border-[rgb(148_163_214/0.35)] focus:border-violet focus:shadow-[0_0_0_4px_rgba(139,124,255,0.18)]',
    )

  return (
    <div className="relative min-h-dvh overflow-hidden lg:grid lg:grid-cols-[1.15fr_1fr]">
      {/* ── Left: 3D crowd flow (full-bleed background on small screens) ── */}
      <section className="absolute inset-0 lg:relative lg:inset-auto" aria-label="Crowd Intelligence">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(139,124,255,0.22),transparent_55%),radial-gradient(ellipse_at_70%_80%,rgba(39,217,195,0.14),transparent_55%)]" />
        <div className={cn('absolute inset-0', !isDesktop && 'opacity-45')}>
          <Suspense fallback={null}>
            <CrowdFlowScene density={isDesktop ? 'high' : 'low'} animate={motionOn} />
          </Suspense>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />

        <div className="relative z-10 hidden h-full flex-col justify-between p-10 lg:flex xl:p-14">
          <Logo />
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="max-w-xl">
            <p className="mb-4 text-[11.5px] font-semibold tracking-[0.3em] text-teal">NEURAL FLOW · CROWD INTELLIGENCE</p>
            <h2 className="text-4xl leading-[1.1] font-semibold tracking-tight xl:text-5xl">
              See every visitor <span className="text-gradient">flow</span>, the moment it happens.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              Live occupancy, footfall, dwell time and demographics for every site and zone — unified in one real-time view.
            </p>
            <ul className="mt-8 flex flex-wrap gap-3">
              {FEATURES.map(({ icon: Icon, label, color }, i) => (
                <motion.li
                  key={label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 + i * 0.1 }}
                  className="glass flex items-center gap-2 rounded-full px-4 py-2 text-[13px]"
                >
                  <Icon className="size-4" style={{ color }} /> {label}
                </motion.li>
              ))}
            </ul>
          </motion.div>
          <p className="text-[12px] text-subtle">© {new Date().getFullYear()} Crowd Intelligence</p>
        </div>
      </section>

      {/* ── Right: sign-in card ── */}
      <section className="relative z-10 flex min-h-dvh items-center justify-center p-5 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="glass-strong relative w-full max-w-[440px] rounded-[28px] p-7 shadow-[0_40px_120px_-40px_rgba(139,124,255,0.55)] sm:p-9"
        >
          <div aria-hidden className="absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-violet/70 to-transparent" />
          <Logo className="lg:hidden" />
          <h1 className="mt-6 text-[26px] font-semibold tracking-tight lg:mt-0">Welcome to Crowd Intelligence</h1>
          <p className="mt-1.5 text-[14.5px] text-muted">Your venue. Your people. Your insights.</p>

          <AnimatePresence>
            {notice && !serverError && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                role="status"
                className="mt-5 flex items-start gap-2 overflow-hidden rounded-xl border border-amber/30 bg-amber/10 px-3.5 py-3 text-[13px] text-amber"
              >
                <Info className="mt-0.5 size-4 shrink-0" /> {notice}
              </motion.p>
            )}
          </AnimatePresence>

          <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5" aria-describedby={serverError ? ids.err : undefined}>
            <div>
              <label htmlFor={ids.email} className="mb-2 block text-[13px] font-medium text-fg">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-subtle peer-focus:text-violet" />
                <input
                  id={ids.email}
                  type="email"
                  autoComplete="username"
                  inputMode="email"
                  placeholder="you@company.com"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? `${ids.email}-e` : undefined}
                  className={fieldCls(!!errors.email)}
                  {...register('email')}
                />
              </div>
              {errors.email && <p id={`${ids.email}-e`} className="mt-1.5 text-[12.5px] text-coral">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor={ids.password} className="mb-2 block text-[13px] font-medium text-fg">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-subtle" />
                <input
                  id={ids.password}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? `${ids.password}-e` : undefined}
                  onKeyUp={(e) => setCapsLock(e.getModifierState('CapsLock'))}
                  className={fieldCls(!!errors.password)}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-subtle transition-colors hover:bg-white/5 hover:text-fg"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
              {errors.password && <p id={`${ids.password}-e`} className="mt-1.5 text-[12.5px] text-coral">{errors.password.message}</p>}
              {capsLock && !errors.password && <p className="mt-1.5 text-[12.5px] text-amber">Caps Lock is on</p>}
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-muted select-none">
              <input type="checkbox" className="size-4 rounded accent-[#8b7cff]" {...register('remember')} />
              Keep me signed in on this device
            </label>

            <AnimatePresence>
              {serverError && (
                <motion.div
                  id={ids.err}
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-start gap-2 rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-3 text-[13px] text-coral"
                >
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {serverError}
                </motion.div>
              )}
            </AnimatePresence>

            <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing in…' : (
                <>
                  Sign In <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-[12px] text-subtle">Protected by token-based authentication · sessions expire automatically</p>
        </motion.div>
      </section>
    </div>
  )
}
