import { Check, Eye, Gem, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface PillarsSectionProps {
  content: TradeFairPageData
}

/** Vision, Mission and Values as three soft cards with the Values card filled in navy. */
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
    <section id="about" className="scroll-mt-[86px] bg-white py-10 sm:scroll-mt-[118px] sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Our vision, mission &"
          accentTitle="values"
          description="The principles the organising team is building the second edition around."
        />

        <Reveal stagger="[data-atf-pillar]">
          <div className="atf-tilt-scene grid grid-cols-1 gap-4 md:grid-cols-3">
            {cards.map(({ pillar, icon: Icon }) => {
              const isAccent = pillar!.id === 'values'
              return (
                <div key={pillar!.id} data-atf-tilt className="h-full">
                  <article
                    data-atf-pillar
                    className={cn(
                      'atf-lift group flex h-full flex-col rounded-3xl p-7 sm:p-8',
                      isAccent ? 'bg-atf-navy text-white' : 'bg-[#f4efe7] text-atf-navy',
                    )}
                  >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        'atf-pop size-5 shrink-0',
                        isAccent ? 'text-atf-amber' : 'text-atf-saffron-dark',
                      )}
                      aria-hidden="true"
                    />
                    <h3 className="font-sans text-xl font-medium tracking-[-0.02em]">
                      {pillar!.title}
                    </h3>
                  </div>

                  {pillar!.description ? (
                    <p
                      className={cn(
                        'mt-4 text-[15px] leading-relaxed',
                        isAccent ? 'text-white/70' : 'text-atf-slate',
                      )}
                    >
                      {pillar!.description}
                    </p>
                  ) : null}

                  {pillar!.values && pillar!.values.length > 0 ? (
                    <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3">
                      {pillar!.values.map((val) => (
                        <li
                          key={val}
                          className="flex items-center gap-2 text-sm font-medium text-white/90"
                        >
                          <Check
                            className="size-3.5 shrink-0 text-atf-amber"
                            strokeWidth={2.5}
                            aria-hidden="true"
                          />
                          <span>{val}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  </article>
                </div>
              )
            })}
          </div>
        </Reveal>

        {content.pillarsNote ? (
          <Reveal delay={140}>
            <p className="mt-8 text-sm text-atf-slate">{content.pillarsNote}</p>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
