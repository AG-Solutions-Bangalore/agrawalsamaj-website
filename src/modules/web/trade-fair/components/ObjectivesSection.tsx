import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'
import { TradeFairIcon } from './icon-map'

interface ObjectivesSectionProps {
  content: TradeFairPageData
}

/**
 * Five sequential objectives connected by an orange step timeline on a clean white canvas,
 * matching Reference Image 1 and PDF Page 15.
 */
export function ObjectivesSection({ content }: ObjectivesSectionProps) {
  const { objectives } = content

  return (
    <section id="objectives" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-8xl px-5 sm:px-8 lg:px-10">
        <SectionIntro
          title="Objectives of the"
          accentTitle="Trade Fair"
          description={objectives.intro}
        />

        <div className="relative pt-4">
       

          <ol className="grid gap-7 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
            {objectives.items.map((item, index) => (
              <li key={item.id} className="h-full last:sm:col-span-2 last:lg:col-span-1">
                <Reveal delay={index * 75} className="h-full">
                  <article className="group relative flex h-full flex-col items-center rounded-2xl border border-[#f2dfd0] bg-white px-4 pb-6 pt-9 text-center shadow-[0_14px_30px_-24px_rgba(16,29,63,0.22)] transition duration-300 hover:-translate-y-1 hover:border-atf-saffron/50 hover:shadow-atf-soft">
                    {/* Step Number Circle sitting on the timeline */}
                    <span className="absolute -top-5 left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-atf-saffron to-[#d9510b] font-sans text-xs font-extrabold text-white shadow-md transition-transform duration-300 group-hover:scale-110">
                      {item.number}
                    </span>

                    <span className="grid size-12 place-items-center rounded-2xl bg-atf-saffron/10 text-atf-saffron transition duration-300 group-hover:bg-atf-saffron group-hover:text-white">
                      <TradeFairIcon name={item.icon} className="size-6" />
                    </span>

                    <h3 className="mt-3.5 font-sans text-base font-extrabold leading-snug text-atf-navy">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-atf-slate sm:text-[13px]">
                      {item.description}
                    </p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
