import { BookOpen, Sparkles } from 'lucide-react'
import { ABOUT_VISUAL, AGRASEN_HERITAGE } from '@/constants'
import { AboutHeading } from './AboutHeading'

export function AboutStorySection() {
  const { etymology } = AGRASEN_HERITAGE

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-stretch gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <div className="order-1 flex min-w-0 flex-col justify-center lg:order-2">
            <AboutHeading
              eyebrow={AGRASEN_HERITAGE.eyebrow}
              title={AGRASEN_HERITAGE.title}
              icon={<BookOpen className="size-3.5" />}
            />

            <p className="mt-5 text-sm leading-relaxed text-ink-soft sm:text-base">
              {AGRASEN_HERITAGE.intro}
            </p>

            <div className="mt-7 rounded-2xl border border-gold-500/25 bg-white p-5 shadow-soft sm:p-6">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-600">
                <Sparkles className="size-3.5" aria-hidden="true" />
                The Meaning of Agrawal
              </p>
              <div className="mt-4 flex flex-wrap items-stretch gap-2.5">
                {etymology.components.map((component, index) => (
                  <div key={component.term} className="flex items-center gap-2.5">
                    {index > 0 ? (
                      <span className="font-display text-xl font-bold text-gold-600" aria-hidden="true">
                        +
                      </span>
                    ) : null}
                    <div className="rounded-xl border border-gold-500/20 bg-cream-50 px-3.5 py-2 text-center">
                      <p className="font-display text-base font-bold leading-none text-brand-900 sm:text-lg">
                        {component.term}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                        {component.meaning}
                      </p>
                    </div>
                  </div>
                ))}
                <span className="hidden items-center font-display text-xl font-bold text-gold-600 sm:flex" aria-hidden="true">
                  =
                </span>
                <div className="flex items-center rounded-xl bg-brand-800 px-4 py-2.5 font-display text-base font-bold text-cream-50 shadow-soft sm:text-lg">
                  {etymology.word}
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">{etymology.description}</p>
            </div>
          </div>

          <div className="order-2 mx-auto w-full max-w-md lg:order-1 lg:max-w-none">
            <div className="relative h-full">
              <div
                className="pointer-events-none absolute -left-4 -top-4 hidden h-full w-full rounded-[2rem] border border-gold-400/45 sm:block"
                aria-hidden="true"
              />
              <figure className="relative h-full overflow-hidden rounded-[2rem] border-[5px] border-gold-400/85 bg-brand-900 shadow-card">
                <div className="aspect-[4/5] overflow-hidden sm:aspect-[5/5.4] lg:absolute lg:inset-0 lg:aspect-auto">
                  <img
                    src={ABOUT_VISUAL.image}
                    alt={ABOUT_VISUAL.alt}
                    width={1152}
                    height={864}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-center"
                  />
                </div>
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/10 to-transparent"
                  aria-hidden="true"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 text-cream-50 sm:p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">
                    {ABOUT_VISUAL.label}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold leading-snug sm:text-xl">
                    {ABOUT_VISUAL.caption}
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
