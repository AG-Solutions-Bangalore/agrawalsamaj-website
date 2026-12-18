import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CalendarDays, UtensilsCrossed } from 'lucide-react'
import { ScrollTrigger, prefersReducedMotion, useGSAP } from '../lib/motion'
import type { TradeFairPageData } from '../types'
import { CountUp } from './CountUp'
import { Reveal } from './Reveal'
import { TradeFairIcon } from './icon-map'

interface HighlightsStripProps {
  content: TradeFairPageData
}

const BIG_STAT_IDS = ['footfalls', 'industries', 'brands'] as const

/**
 * Three concentric rings anchored to the bottom of the stage. Radii are chosen
 * so the inner ring always clears the centred stats and headline (which start
 * below `pt-56`); anything smaller would cross the text.
 */
const RINGS = [
  { id: 'outer', radius: 500, alpha: 0.12, ringDelay: 0, orbitDur: '26s', orbitDelay: '-4s', reverse: false },
  { id: 'middle', radius: 474, alpha: 0.1, ringDelay: 180, orbitDur: '22s', orbitDelay: '-13s', reverse: true },
  { id: 'inner', radius: 448, alpha: 0.07, ringDelay: 360, orbitDur: '18s', orbitDelay: '-7s', reverse: false },
] as const

/**
 * A chip pinned to a point on one of the rings. `angle` is measured clockwise
 * from 12 o'clock; the CSS computes the exact point from the ring box, so the
 * chip sits on the line at every viewport width.
 */
function FloatingChip({
  angle,
  chipClass,
  depth,
  delay,
  floatDuration,
  floatDelay,
  children,
}: {
  angle: number
  chipClass: string
  depth: number
  delay: number
  floatDuration: string
  floatDelay: string
  children: ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className="atf-chip-wrap pointer-events-auto"
      style={
        {
          '--angle': `${angle}deg`,
          '--depth': depth,
          '--delay': `${delay}ms`,
        } as CSSProperties
      }
    >
      <span
        className={`atf-chip-float items-center gap-2 text-xs font-medium text-atf-navy ring-1 transition duration-300 hover:scale-[1.05] ${chipClass}`}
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
 * Interactive highlight stage: three headline figures sit inside concentric
 * rings that grow in on scroll. Chips ride the rings, float, respond to the
 * pointer and orbit sparks glide along each line indefinitely.
 */
export function HighlightsStrip({ content }: HighlightsStripProps) {
  const bigStats = BIG_STAT_IDS.map((id) => content.impact.stats.find((stat) => stat.id === id)).filter(
    (stat): stat is NonNullable<typeof stat> => Boolean(stat),
  )

  const stageRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  // Reveal the rings and chips once the stage scrolls into view.
  useGSAP(() => {
    const node = stageRef.current
    if (!node) return
    if (prefersReducedMotion()) {
      setActive(true)
      return
    }
    ScrollTrigger.create({
      trigger: node,
      start: 'top 72%',
      once: true,
      onEnter: () => setActive(true),
    })
  }, { scope: stageRef })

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
          className="atf-highlight-stage relative mx-auto max-w-5xl overflow-hidden px-5 pb-8 pt-6 sm:pt-10 lg:pb-20 lg:pt-[310px]"
        >
          {/* Pointer spotlight */}
          <div aria-hidden="true" className="atf-stage-spot pointer-events-none absolute inset-0 z-0" />

          {/* Concentric rings + chips riding them */}
          <div className="atf-rings hidden lg:block">
            {RINGS.map((ring) => (
              <div
                key={ring.id}
                className="atf-ring"
                style={
                  {
                    '--r': `${ring.radius}px`,
                    '--ring-alpha': ring.alpha,
                    '--ring-delay': `${ring.ringDelay}ms`,
                  } as CSSProperties
                }
              >
                <span
                  aria-hidden="true"
                  className={`atf-ring-orbit${ring.reverse ? ' atf-ring-orbit-reverse' : ''}`}
                  style={
                    {
                      '--orbit-dur': ring.orbitDur,
                      '--orbit-delay': ring.orbitDelay,
                    } as CSSProperties
                  }
                >
                  <span className="atf-ring-spark" />
                </span>

                {ring.id === 'outer' ? (
                  <>
                    <FloatingChip
                      angle={0}
                      chipClass="rounded-full bg-white px-3.5 py-2 shadow-[0_1px_0_rgba(16,29,63,0.06)] ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={6}
                      delay={80}
                      floatDuration="6.5s"
                      floatDelay="0ms"
                    >
                      <span className="size-1.5 rounded-full bg-atf-saffron" />
                      {content.impact.stats[0]?.value} Expected footfalls
                    </FloatingChip>

                    <FloatingChip
                      angle={-38}
                      chipClass="atf-chip-icon-sm shrink-0 justify-center rounded-2xl bg-white p-0 ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={16}
                      delay={200}
                      floatDuration="5.8s"
                      floatDelay="300ms"
                    >
                      <TradeFairIcon name="stalls" className="size-5 text-atf-saffron-dark" />
                    </FloatingChip>

                    <FloatingChip
                      angle={36}
                      chipClass="rounded-full bg-white px-3.5 py-2 ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={12}
                      delay={140}
                      floatDuration="7.2s"
                      floatDelay="600ms"
                    >
                      <TradeFairIcon name="footfall" className="size-3.5 text-atf-saffron-dark" />
                      {content.impact.stats[1]?.value} Industries
                    </FloatingChip>

                    <FloatingChip
                      angle={48}
                      chipClass="rounded-full bg-white px-3.5 py-2 ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={12}
                      delay={260}
                      floatDuration="6.3s"
                      floatDelay="750ms"
                    >
                      <span className="size-1.5 rounded-full bg-atf-saffron" />
                      Curated food zone
                    </FloatingChip>
                  </>
                ) : null}

                {ring.id === 'middle' ? (
                  <>
                    <FloatingChip
                      angle={-54}
                      chipClass="rounded-full bg-atf-ivory px-3.5 py-2 ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={20}
                      delay={300}
                      floatDuration="6.8s"
                      floatDelay="900ms"
                    >
                      <span className="size-1.5 rounded-full bg-atf-saffron" />
                      Premium &amp; B2B stalls
                    </FloatingChip>

                    <FloatingChip
                      angle={-24}
                      chipClass="atf-chip-icon-lg shrink-0 justify-center rounded-full bg-white p-0 ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={16}
                      delay={360}
                      floatDuration="5.4s"
                      floatDelay="1200ms"
                    >
                      <CalendarDays className="size-5 text-atf-saffron-dark" />
                    </FloatingChip>

                    <FloatingChip
                      angle={24}
                      chipClass="atf-chip-icon-sm shrink-0 justify-center rounded-xl bg-white p-0 ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={16}
                      delay={240}
                      floatDuration="6.1s"
                      floatDelay="450ms"
                    >
                      <UtensilsCrossed className="size-5 text-atf-saffron-dark" />
                    </FloatingChip>

                    <FloatingChip
                      angle={66}
                      chipClass="rounded-full bg-white px-3.5 py-2 ring-atf-navy/10 hover:ring-atf-saffron/40"
                      depth={20}
                      delay={420}
                      floatDuration="7.6s"
                      floatDelay="150ms"
                    >
                      <CalendarDays className="size-3.5 text-atf-saffron-dark" />
                      {content.dates.duration} • {content.venue.city}
                    </FloatingChip>
                  </>
                ) : null}
              </div>
            ))}
          </div>

          {/* Bottom fade so the rings dissolve into the section instead of being cut off */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-28 bg-gradient-to-t from-atf-ivory via-atf-ivory/85 to-transparent lg:block lg:h-36"
          />

          {/* Center stats + heading + tags */}
          <Reveal className="relative z-10 text-center" stagger="[data-atf-highlight-item]">
            <dl className="mx-auto grid max-w-2xl grid-cols-3 items-start justify-items-center gap-x-3 gap-y-6 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-16">
              {bigStats.map((stat) => (
                <div key={stat.id} data-atf-highlight-item className="min-w-0">
                  <dd className="font-sans text-[clamp(1.25rem,6.2vw,3.15rem)] font-medium leading-none tracking-[-0.04em] text-atf-navy tabular-nums sm:text-[clamp(2rem,4.4vw,3.15rem)]">
                    <CountUp value={stat.value} />
                  </dd>
                  <dt className="mt-2 text-[11px] leading-snug text-atf-slate sm:text-sm">{stat.label}</dt>
                </div>
              ))}
            </dl>

            <h2
              data-atf-highlight-item
              className="mx-auto mt-8 max-w-2xl text-balance font-sans text-[clamp(1.35rem,2.6vw,2rem)] font-medium leading-snug tracking-[-0.025em] text-atf-navy"
            >
              Where {content.impact.stats[1]?.value} industries meet{' '}
              {content.impact.stats[0]?.value} visitors over one busy weekend.
            </h2>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              {content.highlights.map((item) => (
                <li key={item.id} data-atf-highlight-item>
                  <span className="atf-rise-sm inline-flex items-center gap-2 rounded-lg bg-atf-ivory px-4 py-2.5 text-xs font-medium text-atf-slate sm:text-[13px]">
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
