import { Check, Megaphone, Target } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { TradeFairIcon } from './icon-map'

interface PublicitySectionProps {
  content: TradeFairPageData
}

/**
 * Full-width deep navy & saffron Marketing & Publicity Plan banner with 3 white cards
 * and centered target tagline strip, matching Reference Image 2 & PDF Pages 18–20.
 */
export function PublicitySection({ content }: PublicitySectionProps) {
  const { publicity } = content

  return (
    <section
      id="publicity"
      className="relative scroll-mt-[86px] sm:scroll-mt-[118px] overflow-hidden bg-gradient-to-br from-[#0e1a3a] via-[#172959] to-[#0f1c3f] py-12 text-white sm:py-16"
    >
      {/* Sweeping saffron organic corner accents matching Reference Image 2 */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 -top-24 size-72 rounded-full bg-atf-saffron/35 blur-2xl" />
        <div className="absolute -bottom-24 -right-24 size-80 rounded-full bg-atf-saffron/30 blur-2xl" />
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-atf-saffron via-atf-amber to-atf-saffron" />
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-atf-saffron via-atf-amber to-atf-saffron" />
      </div>

      <div className="relative mx-auto max-w-8xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-7 lg:grid-cols-[0.78fr_2.22fr] lg:items-center">
          {/* Left Campaign Intro */}
          <Reveal className="text-center lg:text-left">
            <div className="mx-auto inline-grid size-16 place-items-center rounded-2xl border border-atf-amber/40 bg-gradient-to-br from-atf-saffron to-[#d94d0c] text-white shadow-lg lg:mx-0">
              <Megaphone className="size-8 -rotate-12" aria-hidden="true" />
            </div>

            <h2 className="mt-4 font-sans text-2xl font-black uppercase leading-tight tracking-tight text-white sm:text-[1.8rem]">
              Marketing &{' '}
              <span className="block text-atf-amber">Publicity Plan</span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-white/80">
              {publicity.intro}
            </p>
          </Reveal>

          {/* Right 3 White Cards with Orange Header Bars */}
          <div className="grid gap-4 md:grid-cols-3">
            {publicity.columns.map((column, index) => (
              <Reveal key={column.id} delay={index * 75} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white text-atf-navy shadow-[0_18px_40px_-20px_rgba(0,0,0,0.5)]">
                  <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#ea5a13] to-[#f48224] px-4 py-3 text-white">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/15">
                      <TradeFairIcon name={column.icon} className="size-4" />
                    </span>
                    <h3 className="font-sans text-sm font-extrabold sm:text-[15px]">
                      {column.title}
                    </h3>
                  </div>

                  <ul className="flex-1 space-y-2.5 p-4 sm:p-5">
                    {column.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs font-medium leading-snug text-atf-navy sm:text-[13px]">
                        <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-atf-saffron text-white">
                          <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Bottom Highlighted White Pill Bar */}
        <Reveal delay={140}>
          <div className="mx-auto mt-7 flex max-w-2xl items-center justify-center gap-2.5 rounded-full bg-white px-5 py-2.5 text-center text-xs font-extrabold text-atf-navy shadow-lg sm:text-sm">
            <Target className="size-4 shrink-0 text-[#d94d0c]" aria-hidden="true" />
            <span>{publicity.tagline}</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
