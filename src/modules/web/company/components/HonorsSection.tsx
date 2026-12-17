import { Route, Ship, Stamp } from 'lucide-react'
import { ABOUT_PAGE, NATIONAL_HONORS } from '@/constants'
import { AboutHeading } from './AboutHeading'

const HONOR_ICONS = {
  'postage-stamp': Stamp,
  'merchant-vessel': Ship,
  'national-highway': Route,
} as const

export function HonorsSection() {
  return (
    <section className="border-y border-gold-500/15 bg-cream-100/65 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AboutHeading
          align="center"
          eyebrow={ABOUT_PAGE.honorsHeading.eyebrow}
          title={ABOUT_PAGE.honorsHeading.title}
          description={ABOUT_PAGE.honorsHeading.description}
        />

        <div className="mt-9 grid gap-4 md:grid-cols-3 lg:gap-5">
          {NATIONAL_HONORS.map((honor) => {
            const Icon = HONOR_ICONS[honor.id as keyof typeof HONOR_ICONS] ?? Stamp

            return (
              <article
                key={honor.id}
                className="group relative overflow-hidden rounded-2xl border border-gold-500/20 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-gold-400/60 hover:shadow-card"
              >
                <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 text-gold-200 shadow-soft">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-gold-600">
                  {honor.meta}
                </p>
                <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-brand-900">
                  {honor.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{honor.description}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
