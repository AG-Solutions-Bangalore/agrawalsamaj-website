import { Scale, Users, Vote } from 'lucide-react'
import { ABOUT_PAGE, CORE_PRINCIPLES } from '@/constants'
import { AboutHeading } from './AboutHeading'

const IDEAL_ICONS = {
  'democratic-governance': Vote,
  'economic-equality': Scale,
  'social-equality': Users,
} as const

export function IdealsSection() {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AboutHeading
          align="center"
          eyebrow={ABOUT_PAGE.idealsHeading.eyebrow}
          title={ABOUT_PAGE.idealsHeading.title}
          description={ABOUT_PAGE.idealsHeading.description}
        />

        <div className="mt-9 grid gap-4 md:grid-cols-3 lg:gap-5">
          {CORE_PRINCIPLES.map((principle, index) => {
            const Icon = IDEAL_ICONS[principle.id as keyof typeof IDEAL_ICONS] ?? Users

            return (
              <article
                key={principle.id}
                className="group relative overflow-hidden rounded-2xl border border-gold-500/20 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-700 via-gold-400 to-brand-700"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-cream-100 text-brand-800 ring-1 ring-gold-500/25 transition group-hover:bg-brand-800 group-hover:text-gold-200">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-3xl font-bold leading-none text-gold-500/35" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold leading-snug text-brand-900">
                  {principle.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{principle.description}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
