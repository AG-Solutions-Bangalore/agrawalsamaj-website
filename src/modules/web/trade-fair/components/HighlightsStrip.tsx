import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'
import { TradeFairIcon } from './icon-map'

interface HighlightsStripProps {
  content: TradeFairPageData
}

/** Four centered highlight cards matching Reference Image 1. */
export function HighlightsStrip({ content }: HighlightsStripProps) {
  return (
    <section aria-label="Event Highlights" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionIntro title="Event" accentTitle="Highlights" />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {content.highlights.map((item, index) => (
            <Reveal key={item.id} delay={index * 70}>
              <article className="group flex h-full flex-col items-center justify-center rounded-2xl border border-[#f2dfd0] bg-gradient-to-b from-[#fffaf5] via-white to-[#fff5ea] px-4 py-6 text-center shadow-[0_14px_30px_-24px_rgba(238,106,31,0.45)] transition duration-300 hover:-translate-y-1 hover:border-atf-saffron/45 hover:shadow-atf-soft sm:px-6 sm:py-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-atf-saffron/10 text-atf-saffron transition duration-300 group-hover:scale-110 group-hover:bg-atf-saffron group-hover:text-white">
                  <TradeFairIcon name={item.icon} className="size-6" />
                </span>
                <p className="mt-4 font-sans text-xl font-extrabold leading-tight text-atf-saffron sm:text-[1.6rem]">
                  {item.value}
                </p>
                <p className="mt-1.5 text-xs font-bold text-atf-navy sm:text-sm">
                  {item.label}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
