import { cn } from '@/lib/utils'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'
import { TradeFairIcon } from './icon-map'

interface ObjectivesSectionProps {
  content: TradeFairPageData
}

/**
 * Five objectives in chamfered cards: neutral tiles with the middle objective
 * filled in navy so the row has one clear focus.
 */
export function ObjectivesSection({ content }: ObjectivesSectionProps) {
  const { objectives } = content

  return (
    <section
      id="objectives"
      className="scroll-mt-[86px] bg-white py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Objectives of the"
          accentTitle="trade fair"
          description={objectives.intro}
        />

        <Reveal stagger="[data-atf-objective]">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {objectives.items.map((item, index) => {
              const isAccent = index === 2
              return (
                <li
                  key={item.id}
                  data-atf-objective
                  className="h-full last:sm:col-span-2 last:lg:col-span-1"
                >
                  <article
                    className={cn(
                      'atf-lift group atf-chamfer flex h-full flex-col rounded-2xl p-5 transition-colors sm:p-6',
                      isAccent
                        ? 'bg-atf-navy text-white'
                        : 'bg-[#f4efe7] text-atf-navy hover:bg-[#eee6da]',
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <TradeFairIcon
                        name={item.icon}
                        className={cn(
                          'atf-pop size-5',
                          isAccent ? 'text-atf-amber' : 'text-atf-saffron-dark',
                        )}
                      />
                      <span
                        className={cn(
                          'text-xs tabular-nums',
                          isAccent ? 'text-white/50' : 'text-atf-muted',
                        )}
                      >
                        {item.number}
                      </span>
                    </div>

                    <h3 className="mt-6 font-sans text-lg font-medium leading-snug tracking-[-0.015em]">
                      {item.title}
                    </h3>

                    <p
                      className={cn(
                        'mt-2 text-[13px] leading-relaxed',
                        isAccent ? 'text-white/65' : 'text-atf-slate',
                      )}
                    >
                      {item.description}
                    </p>
                  </article>
                </li>
              )
            })}
          </ol>
        </Reveal>
      </div>
    </section>
  )
}
