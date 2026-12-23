import { useRef } from 'react'
import { Award, Building2, Handshake, Sparkles, TrendingUp, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import type { TradeFairPageData } from '../types'
import { CountUp } from './CountUp'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface ImpactSectionProps {
  content: TradeFairPageData
}

const STAT_ICONS = {
  footfalls: Users,
  brands: Building2,
  industries: Sparkles,
  visibility: TrendingUp,
  leads: Handshake,
  partnerships: Award,
} as const

/** Previous edition impact figures on a navy band, as chamfered stat cards with one amber highlight. */
export function ImpactSection({ content }: ImpactSectionProps) {
  const { impact } = content
  const sectionRef = useRef<HTMLElement>(null)

  // Drift the dimmed venue photo behind the navy band as the section passes.
  useGSAP(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return
    const background = section.querySelector<HTMLImageElement>('[data-atf-impact-bg]')
    if (!background) return
    gsap.fromTo(
      background,
      { yPercent: -4, scale: 1.12 },
      {
        yPercent: 4,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.4,
        },
      },
    )
  }, { scope: sectionRef })

  return (
    <section
      ref={sectionRef}
      id="impact"
      className="relative scroll-mt-[86px] overflow-hidden bg-atf-navy py-10 text-white sm:scroll-mt-[118px] sm:py-14"
    >
      <img
        data-atf-impact-bg
        src={impact.backgroundImage}
        alt=""
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover opacity-15"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-atf-navy/80 via-atf-navy/92 to-atf-navy"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title={impact.title}
          description={impact.subtitle}
          tone="light"
        />

        <Reveal stagger="[data-atf-stat]">
          <dl className="atf-tilt-scene grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {impact.stats.map((stat, index) => {
              const Icon = STAT_ICONS[stat.id as keyof typeof STAT_ICONS] ?? Sparkles
              const isAccent = index === 0
              return (
                <div key={stat.id} data-atf-tilt className="h-full">
                  <div
                    data-atf-stat
                    className={cn(
                      'atf-lift group atf-chamfer flex h-full flex-col rounded-2xl p-5',
                      isAccent ? 'bg-atf-amber text-atf-navy' : 'bg-white/[0.07] text-white',
                    )}
                  >
                  <Icon
                    className={cn(
                      'atf-pop size-4',
                      isAccent ? 'text-atf-navy' : 'text-atf-amber',
                    )}
                    aria-hidden="true"
                  />
                  <dd className="order-2 mt-8 font-sans text-[1.7rem] font-medium leading-none tracking-[-0.03em] tabular-nums sm:text-[1.9rem]">
                    <CountUp value={stat.value} />
                  </dd>
                  <dt
                    className={cn(
                      'order-3 mt-2 text-[13px] font-medium leading-snug',
                      isAccent ? 'text-atf-navy/80' : 'text-white/80',
                    )}
                  >
                    {stat.label}
                  </dt>
                  {stat.note ? (
                    <p
                      className={cn(
                        'order-4 mt-1 text-[11px] leading-snug',
                        isAccent ? 'text-atf-navy/60' : 'text-white/50',
                      )}
                    >
                      {stat.note}
                    </p>
                  ) : null}
                  </div>
                </div>
              )
            })}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
