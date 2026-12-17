import { motion } from 'framer-motion'
import { CalendarDays, MapPin, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useSocket } from '@/hooks/useSocket'
import { useNow } from '@/hooks/useNow'
import type { Site } from '@/types/site'
import { fmt } from '@/utils/dateUtils'

function greeting(hour: number) {
  if (hour < 5) return 'Good evening'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function HeroSection({ name, site, updatedAt, onRefresh, refreshing }: { name: string; site: Site | null; updatedAt: number | null; onRefresh: () => void; refreshing: boolean }) {
  const now = useNow(30_000)
  const { status } = useSocket()
  const tz = site?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  const live = status === 'connected'

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-[24px] border border-line bg-[linear-gradient(120deg,rgba(139,124,255,0.16),rgba(16,22,38,0.6)_45%,rgba(39,217,195,0.12))] px-5 py-6 sm:px-8 sm:py-7"
    >
      {/* ambient art */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 right-[18%] size-64 animate-drift rounded-full bg-violet/25 blur-3xl" />
        <div className="absolute -bottom-24 right-0 size-72 animate-drift rounded-full bg-teal/15 blur-3xl [animation-delay:-6s]" />
        <svg className="absolute top-0 right-0 hidden h-full w-[48%] opacity-60 md:block" viewBox="0 0 400 160" preserveAspectRatio="none">
          {[0, 1, 2, 3].map((i) => (
            <motion.path
              key={i}
              d={`M0 ${120 - i * 18} C 90 ${60 - i * 6}, 160 ${150 - i * 10}, 250 ${80 - i * 12} S 360 ${40 + i * 8}, 400 ${30 + i * 14}`}
              fill="none"
              stroke={i % 2 ? '#27d9c3' : '#8b7cff'}
              strokeOpacity={0.25 - i * 0.04}
              strokeWidth={1.2}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, delay: i * 0.2, ease: 'easeInOut' }}
            />
          ))}
          {[[60, 92], [168, 118], [250, 74], [340, 52]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3} fill={i % 2 ? '#27d9c3' : '#8b7cff'}>
              <animate attributeName="r" values="2.5;4.5;2.5" dur={`${2.4 + i * 0.4}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </svg>
      </div>

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-ink-950/40 px-3 py-1 text-[11.5px] font-medium text-muted">
            <span className="relative flex size-2">
              {live && <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal opacity-70" />}
              <span className={`relative inline-flex size-2 rounded-full ${live ? 'bg-teal' : 'bg-amber'}`} />
            </span>
            {live ? 'Live monitoring active' : 'Live feed connecting…'}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[32px]">
            <span className="text-gradient">{greeting(new Date(now).getHours())}, Welcome back</span>
            <span className="text-fg">{name ? `, ${name.split(' ')[0]}!` : '!'}</span>
          </h1>
          <p className="mt-2 text-[14.5px] text-muted">Here's what's happening across your venue today.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
          {site && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-ink-950/40 px-2.5 py-1.5 text-fg">
              <MapPin className="size-3.5 text-violet" /> {site.name}
              {site.city && <span className="text-subtle">· {site.city}</span>}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-ink-950/40 px-2.5 py-1.5 text-muted">
            <CalendarDays className="size-3.5 text-teal" /> {fmt.fullDate(now, tz)} · {fmt.time(now, tz)} {fmt.tzAbbr(now, tz)}
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg border border-line bg-ink-950/40 py-1 pr-1 pl-2.5 text-muted">
            {updatedAt ? `Updated ${fmt.timeSec(updatedAt, tz)}` : 'Loading…'}
            <Button size="sm" variant="ghost" className="h-7 px-2" onClick={onRefresh} aria-label="Refresh analytics">
              <RefreshCw className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
          </span>
        </div>
      </div>
    </motion.section>
  )
}
