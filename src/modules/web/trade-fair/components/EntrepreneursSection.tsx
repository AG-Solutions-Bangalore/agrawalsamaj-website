import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'
import { TradeFairIcon } from './icon-map'

interface EntrepreneursSectionProps {
  content: TradeFairPageData
}

/** Industry list laid out as a soft tag cloud of rounded pills. */
export function EntrepreneursSection({ content }: EntrepreneursSectionProps) {
  const { lookingFor } = content

  return (
    <section
      id="entrepreneurs"
      className="scroll-mt-[86px] bg-atf-ivory py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Who Can "
          accentTitle="Participate?"
          description={lookingFor.subtitle}
        />

        <Reveal stagger="li">
          <ul className="flex flex-wrap gap-2.5">
            {lookingFor.categories.map((category) => (
              <li key={category.id} className="max-w-full">
                <span className="atf-rise-sm group inline-flex max-w-full items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-medium text-atf-navy transition-colors hover:bg-atf-navy hover:text-white sm:text-sm">
                  <TradeFairIcon
                    name={category.icon}
                    className="atf-pop size-4 shrink-0 text-atf-saffron-dark group-hover:text-atf-amber"
                  />
                  <span className="leading-snug">{category.label}</span>
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-7 text-sm text-atf-slate">{lookingFor.closingNote}</p>
        </Reveal>
      </div>
    </section>
  )
}
