import { Check } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { TradeFairIcon } from './icon-map'

interface PublicitySectionProps {
  content: TradeFairPageData
}

/** Deep navy band presenting the three publicity channels as simple paper cards. */
export function PublicitySection({ content }: PublicitySectionProps) {
  const { publicity } = content

  return (
    <section
      id="publicity"
      className="relative scroll-mt-[86px] overflow-hidden bg-atf-navy py-10 text-white sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section head */}
        <Reveal className="mb-7 sm:mb-9" stagger="[data-atf-publicity-head]">
          <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr] md:items-end md:gap-10">
            <h2
              data-atf-publicity-head
              className="max-w-3xl text-balance font-sans text-[clamp(1.8rem,3.4vw,2.65rem)] font-medium leading-[1.12] tracking-[-0.03em] text-white"
            >
              Marketing &amp; <span className="text-atf-amber">publicity plan</span>
            </h2>
            <p
              data-atf-publicity-head
              className="max-w-md text-[15px] leading-relaxed text-white/65 md:justify-self-end md:text-right"
            >
              {publicity.intro}
            </p>
          </div>
        </Reveal>

        {/* 3 Channel Cards */}
        <Reveal stagger="[data-atf-publicity]">
          <div className="atf-tilt-scene grid gap-4 md:grid-cols-3">
            {publicity.columns.map((column) => (
              <div key={column.id} data-atf-tilt className="h-full">
                <article
                  data-atf-publicity
                  className="atf-lift group flex h-full flex-col rounded-3xl bg-atf-ivory p-6 text-atf-navy sm:p-7"
                >
                <div className="flex items-center gap-2.5">
                  <TradeFairIcon
                    name={column.icon}
                    className="atf-pop size-4 shrink-0 text-atf-saffron-dark"
                  />
                  <h3 className="font-sans text-lg font-medium tracking-[-0.015em]">
                    {column.title}
                  </h3>
                </div>

                <ul className="mt-5 flex-1 space-y-3 border-t border-atf-navy/10 pt-5">
                  {column.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13px] leading-snug text-atf-navy/85"
                    >
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-atf-saffron-dark"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                </article>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
