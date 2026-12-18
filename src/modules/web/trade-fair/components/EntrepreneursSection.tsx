import { Sparkles } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'
import { TradeFairIcon } from './icon-map'

interface EntrepreneursSectionProps {
  content: TradeFairPageData
}

/** 22 entrepreneur industry pills + highlighted closing banner pill matching Reference Image 1. */
export function EntrepreneursSection({ content }: EntrepreneursSectionProps) {
  const { lookingFor } = content

  return (
    <section id="entrepreneurs" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="We Are Looking For –"
          accentTitle="Entrepreneurs"
          description={lookingFor.subtitle}
        />

        <Reveal>
          <ul className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {lookingFor.categories.map((category) => (
              <li key={category.id} className="max-w-full">
                <div className="group inline-flex max-w-full items-center gap-2.5 rounded-full border border-[#eedfce] bg-white px-3.5 py-2 text-left text-xs font-bold text-atf-navy shadow-[0_6px_16px_-12px_rgba(16,29,63,0.22)] transition duration-200 hover:-translate-y-0.5 hover:border-atf-saffron/60 hover:bg-[#fffaf4] sm:px-4.5 sm:py-2.5 sm:text-sm">
                  <span className="glass-border grid size-6 shrink-0 place-items-center rounded-full bg-atf-saffron/10 text-atf-saffron transition group-hover:bg-atf-saffron group-hover:text-white">
                    <TradeFairIcon name={category.icon} className="size-3.5" />
                  </span>
                  <span className="leading-snug">{category.label}</span>
                </div>
              </li>
            ))}

            <li className="max-w-full">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#f2c278] bg-gradient-to-r from-[#fef2da] to-[#fde5b8] px-5 py-2 text-center text-xs font-extrabold text-[#9c3e08] shadow-sm sm:py-2.5 sm:text-sm">
                <Sparkles className="size-4 shrink-0 text-atf-saffron" aria-hidden="true" />
                <span>{lookingFor.closingNote}</span>
              </div>
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
