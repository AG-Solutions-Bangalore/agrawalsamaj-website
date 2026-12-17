import { Award, Building2, Handshake, Sparkles, TrendingUp, Users } from 'lucide-react'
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

/**
 * Previous Edition Event Impact & Highlights banner with floating white icon stat cards
 * matching Reference Image 3.
 */
export function ImpactSection({ content }: ImpactSectionProps) {
  const { impact } = content

  return (
    <section
      id="impact"
      className="relative scroll-mt-[86px] sm:scroll-mt-[118px] overflow-hidden bg-atf-navy py-14 text-white sm:py-18"
    >
      <img
        src={impact.backgroundImage}
        alt=""
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover opacity-45"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#2e1512]/80 via-[#1b1c36]/82 to-[#2a1714]/88"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-8xl px-5 sm:px-8 lg:px-10">
        <SectionIntro
          eyebrow={impact.eyebrow}
          title={impact.title}
          description={impact.subtitle}
          tone="light"
          flanked={false}
        />

        <dl className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {impact.stats.map((stat, index) => {
            const Icon = STAT_ICONS[stat.id as keyof typeof STAT_ICONS] ?? Sparkles
            return (
              <Reveal key={stat.id} delay={index * 60} className="h-full">
                <div className="group flex h-full flex-col items-center justify-center rounded-2xl bg-white px-3.5 py-5 text-center shadow-[0_18px_38px_-18px_rgba(0,0,0,0.55)] transition duration-300 hover:-translate-y-1">
                  <span className="grid size-10 place-items-center rounded-xl bg-atf-saffron/10 text-atf-saffron transition group-hover:bg-atf-saffron group-hover:text-white">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <dd className="order-2 mt-3 font-sans text-xl font-black leading-none tracking-tight text-[#d94d0c] sm:text-2xl">
                    <CountUp value={stat.value} />
                  </dd>
                  <dt className="order-3 mt-1.5 text-xs font-extrabold leading-snug text-atf-navy">
                    {stat.label}
                  </dt>
                  {stat.note ? (
                    <p className="order-4 mt-1 text-[10px] font-semibold text-atf-muted">
                      {stat.note}
                    </p>
                  ) : null}
                </div>
              </Reveal>
            )
          })}
        </dl>
      </div>
    </section>
  )
}
