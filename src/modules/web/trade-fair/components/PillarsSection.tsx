import { Check, Eye, Gem, Quote, Target } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface PillarsSectionProps {
  content: TradeFairPageData
}

/**
 * Vision, Mission and Values in three balanced white cards with golden sunrise header artwork,
 * matching Reference Image 1 and PDF Page 12.
 */
export function PillarsSection({ content }: PillarsSectionProps) {
  const vision = content.pillars.find((pillar) => pillar.id === 'vision')
  const mission = content.pillars.find((pillar) => pillar.id === 'mission')
  const values = content.pillars.find((pillar) => pillar.id === 'values')

  const cards = [
    { pillar: vision, icon: Eye },
    { pillar: mission, icon: Target },
    { pillar: values, icon: Gem },
  ].filter((item) => Boolean(item.pillar))

  return (
    <section id="about" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro title="Our Vision, Mission &" accentTitle="Values" />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {cards.map(({ pillar, icon: Icon }, index) => (
            <Reveal key={pillar!.id} delay={index * 80} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#f2dfd0] bg-white p-5 shadow-[0_18px_40px_-28px_rgba(16,29,63,0.22)] transition duration-300 hover:-translate-y-1 hover:border-atf-saffron/45 hover:shadow-atf sm:p-6 lg:p-7">
                {/* Warm sunrise mountain artwork in top-right corner */}
                <div className="pointer-events-none absolute right-0 top-0 h-32 w-3/4 overflow-hidden opacity-85" aria-hidden="true">
                  <img
                    src={content.pillarsAccentImage}
                    alt=""
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-right-top transition duration-500 group-hover:scale-105"
                    style={{
                      maskImage:
                        'radial-gradient(ellipse at 90% 10%, #000 35%, transparent 82%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse at 90% 10%, #000 35%, transparent 82%)',
                    }}
                  />
                </div>

                <div className="relative flex flex-1 flex-col">
                  <span className="grid size-12 place-items-center rounded-2xl border border-atf-saffron/25 bg-[#fff5eb] text-atf-saffron shadow-sm transition group-hover:bg-atf-saffron group-hover:text-white">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>

                  <h3 className="mt-4 font-sans text-xl font-extrabold text-atf-saffron sm:text-2xl">
                    {pillar!.title}
                  </h3>

                  {pillar!.description ? (
                    <p className="mt-3 text-sm leading-relaxed text-atf-navy/85 sm:text-[15px]">
                      {pillar!.description}
                    </p>
                  ) : null}

                  {pillar!.values && pillar!.values.length > 0 ? (
                    <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5">
                      {pillar!.values.map((val) => (
                        <li
                          key={val}
                          className="flex items-center gap-2 text-sm font-bold text-atf-navy"
                        >
                          <span className="glass-border grid size-5 shrink-0 place-items-center rounded-full bg-atf-saffron text-white">
                            <Check className="size-3 stroke-[3]" aria-hidden="true" />
                          </span>
                          <span>{val}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {content.pillarsNote ? (
          <Reveal delay={140}>
            <div className="mx-auto mt-6 flex max-w-2xl items-center justify-center gap-2 rounded-full border border-[#f2dfd0] bg-[#fffaf4] px-5 py-2.5 text-center text-xs font-bold text-atf-navy sm:text-sm">
              <Quote className="size-4 shrink-0 text-atf-saffron" aria-hidden="true" />
              <span>{content.pillarsNote}</span>
            </div>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
