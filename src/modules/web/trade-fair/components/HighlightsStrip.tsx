import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CalendarDays, UtensilsCrossed } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { CountUp } from './CountUp'
import { Reveal } from './Reveal'
import { TradeFairIcon } from './icon-map'

interface HighlightsStripProps {
  content: TradeFairPageData
}

const BIG_STAT_IDS = ['footfalls', 'industries', 'brands'] as const

function FloatingChip({
  wrapperClass,
  chipClass,
  centered = false,
  depth,
  delay,
  floatDuration,
  floatDelay,
  children,
}: {
  wrapperClass: string
  chipClass: string
  centered?: boolean
  depth: number
  delay: number
  floatDuration: string
  floatDelay: string
  children: ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={`atf-chip-wrap pointer-events-auto absolute ${wrapperClass}${
        centered ? ' atf-chip-wrap-center' : ''
      }`}
      style={
        {
          '--depth': depth,
          '--delay': `${delay}ms`,
        } as CSSProperties
      }
    >
      <span
        className={`atf-chip-float items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-atf-navy ring-1 transition duration-300 hover:scale-[1.05] ${
          chipClass || 'bg-white ring-atf-navy/10 hover:ring-atf-saffron/40'
        }`}
        style={
          {
            '--float-dur': floatDuration,
            '--float-delay': floatDelay,
          } as CSSProperties
        }
      >
        {children}
      </span>
    </span>
  )
}

/**
 * Interactive highlight stage: three headline figures sit over fine arch lines
 * that draw in on scroll, while fact chips float, drift with the pointer and
 * light up under a soft cursor spotlight.
 */
export function HighlightsStrip({ content }: HighlightsStripProps) {
  const bigStats = BIG_STAT_IDS.map((id) => content.impact.stats.find((stat) => stat.id === id)).filter(
    (stat): stat is NonNullable<typeof stat> => Boolean(stat),
  )

  const stageRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  // Start the arch draw-in and chip entrance once the stage is on screen.
  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(() => setActive(true))
      return () => window.cancelAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(true)
            observer.disconnect()
          }
        }
      },
      { threshold: 0.22 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Pointer parallax + spotlight. Exposes normalised variables the CSS reads.
  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    if (typeof window.matchMedia !== 'function') return
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(hover: none)').matches
    ) {
      return
    }

    let frame = 0
    const handleMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect()
      const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
      const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
      if (frame) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        node.style.setProperty('--atf-px', (x - 0.5).toFixed(3))
        node.style.setProperty('--atf-py', (y - 0.5).toFixed(3))
        node.style.setProperty('--atf-mx', `${(x * 100).toFixed(1)}%`)
        node.style.setProperty('--atf-my', `${(y * 100).toFixed(1)}%`)
      })
    }
    const handleLeave = () => {
      if (frame) window.cancelAnimationFrame(frame)
      node.style.setProperty('--atf-px', '0')
      node.style.setProperty('--atf-py', '0')
    }

    node.addEventListener('pointermove', handleMove)
    node.addEventListener('pointerleave', handleLeave)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      node.removeEventListener('pointermove', handleMove)
      node.removeEventListener('pointerleave', handleLeave)
    }
  }, [])

  return (
    <section aria-label="Event highlights" className="bg-atf-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div
          ref={stageRef}
          data-active={active ? 'true' : 'false'}
          className="atf-highlight-stage relative mx-auto max-w-5xl overflow-hidden px-5 pt-48 pb-14"
        >
          {/* Pointer spotlight */}
          <div aria-hidden="true" className="atf-stage-spot pointer-events-none absolute inset-0 z-0" />

          {/* Concentric circular arches that draw in when the stage enters view */}
          <svg
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-full w-full"
            viewBox="0 0 1000 540"
            preserveAspectRatio="xMidYMax slice"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 540A500 500 0 0 1 1000 540"
              pathLength={1}
              stroke="currentColor"
              className="atf-arch-line text-atf-navy/12"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ '--arch-delay': '0ms' } as CSSProperties}
            />
            <path
              d="M130 540A370 370 0 0 1 870 540"
              pathLength={1}
              stroke="currentColor"
              className="atf-arch-line text-atf-navy/10"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ '--arch-delay': '220ms' } as CSSProperties}
            />
            <path
              d="M260 540A240 240 0 0 1 740 540"
              pathLength={1}
              stroke="currentColor"
              className="atf-arch-line text-atf-navy/[0.07]"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ '--arch-delay': '440ms' } as CSSProperties}
            />
          </svg>

          {/* Bottom fade so the arches dissolve into the section instead of being cut off */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-t from-atf-ivory via-atf-ivory/85 to-transparent sm:h-48 lg:h-56"
          />

          {/* Floating chips resting on the arcs (desktop) */}
          <div className="pointer-events-none absolute inset-0 z-[5] hidden lg:block">
            <FloatingChip
              wrapperClass="left-1/2 top-[4%]"
              chipClass="bg-white shadow-[0_1px_0_rgba(16,29,63,0.06)] ring-atf-navy/10 hover:ring-atf-saffron/40"
              centered
              depth={6}
              delay={60}
              floatDuration="6.5s"
              floatDelay="0ms"
            >
              <span className="size-1.5 rounded-full bg-atf-saffron" />
              {content.impact.stats[0]?.value} Expected footfalls
            </FloatingChip>

            <FloatingChip
              wrapperClass="right-[29%] top-[15%]"
              chipClass="bg-white ring-atf-navy/10 hover:ring-atf-saffron/40"
              depth={12}
              delay={140}
              floatDuration="7.2s"
              floatDelay="600ms"
            >
              <TradeFairIcon name="footfall" className="size-3.5 text-atf-saffron-dark" />
              {content.impact.stats[1]?.value} Industries
            </FloatingChip>

            <FloatingChip
              wrapperClass="left-[20%] top-[16%]"
              chipClass="size-12 justify-center rounded-2xl bg-white p-0 ring-atf-navy/10 hover:ring-atf-saffron/40"
              depth={18}
              delay={200}
              floatDuration="5.8s"
              floatDelay="300ms"
            >
              <TradeFairIcon name="stalls" className="size-5 text-atf-saffron-dark" />
            </FloatingChip>

            <FloatingChip
              wrapperClass="left-[8%] top-[29%]"
              chipClass="bg-atf-ivory px-3.5 py-1.5 ring-atf-navy/10 hover:ring-atf-saffron/40"
              depth={22}
              delay={280}
              floatDuration="6.8s"
              floatDelay="900ms"
            >
              <span className="size-1.5 rounded-full bg-atf-saffron" />
              Premium &amp; B2B stalls
            </FloatingChip>

            <FloatingChip
              wrapperClass="left-[15%] top-[40%]"
              chipClass="size-14 justify-center rounded-full bg-white p-0 ring-atf-navy/10 hover:ring-atf-saffron/40"
              depth={16}
              delay={340}
              floatDuration="5.4s"
              floatDelay="1200ms"
            >
              <CalendarDays className="size-5 text-atf-saffron-dark" />
            </FloatingChip>

            <FloatingChip
              wrapperClass="right-[18%] top-[30%]"
              chipClass="size-12 justify-center rounded-xl bg-white p-0 ring-atf-navy/10 hover:ring-atf-saffron/40"
              depth={18}
              delay={260}
              floatDuration="6.1s"
              floatDelay="450ms"
            >
              <UtensilsCrossed className="size-5 text-atf-saffron-dark" />
            </FloatingChip>

            <FloatingChip
              wrapperClass="right-[6%] top-[37%]"
              chipClass="bg-white ring-atf-navy/10 hover:ring-atf-saffron/40"
              depth={24}
              delay={380}
              floatDuration="7.6s"
              floatDelay="150ms"
            >
              <CalendarDays className="size-3.5 text-atf-saffron-dark" />
              {content.dates.duration} • {content.venue.city}
            </FloatingChip>

            <FloatingChip
              wrapperClass="right-[23%] top-[22%]"
              chipClass="bg-white ring-atf-navy/10 hover:ring-atf-saffron/40"
              depth={12}
              delay={180}
              floatDuration="6.3s"
              floatDelay="750ms"
            >
              <span className="size-1.5 rounded-full bg-atf-saffron" />
              Curated food zone
            </FloatingChip>
          </div>

          {/* Center stats + heading + tags */}
          <Reveal className="relative z-10 text-center">
            <dl className="mx-auto flex max-w-2xl flex-wrap items-start justify-center gap-x-10 gap-y-6 sm:gap-x-16">
              {bigStats.map((stat) => (
                <div key={stat.id}>
                  <dd className="font-sans text-[clamp(2rem,4.4vw,3.15rem)] font-medium leading-none tracking-[-0.04em] text-atf-navy tabular-nums">
                    <CountUp value={stat.value} />
                  </dd>
                  <dt className="mt-2 text-xs text-atf-slate sm:text-sm">{stat.label}</dt>
                </div>
              ))}
            </dl>

            <h2 className="mx-auto mt-8 max-w-2xl text-balance font-sans text-[clamp(1.35rem,2.6vw,2rem)] font-medium leading-snug tracking-[-0.025em] text-atf-navy">
              Where {content.impact.stats[1]?.value} industries meet{' '}
              {content.impact.stats[0]?.value} visitors over one busy weekend.
            </h2>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              {content.highlights.map((item) => (
                <li key={item.id}>
                  <span className="inline-flex items-center gap-2 rounded-lg bg-atf-ivory px-4 py-2.5 text-xs font-medium text-atf-slate sm:text-[13px]">
                    <TradeFairIcon name={item.icon} className="size-3.5 text-atf-saffron-dark" />
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
