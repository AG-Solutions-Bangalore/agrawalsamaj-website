import { HandHeart, Landmark, Sprout, Users } from 'lucide-react'
import { ABOUT_PAGE, IMPACT_FIGURES } from '@/constants'
import { AboutHeading } from './AboutHeading'

const IMPACT_ICONS = {
  population: Users,
  'income-tax': Landmark,
  donations: HandHeart,
  gaushalas: Sprout,
} as const

export function ImpactSection() {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AboutHeading
          align="center"
          eyebrow={ABOUT_PAGE.impactHeading.eyebrow}
          title={ABOUT_PAGE.impactHeading.title}
          description={ABOUT_PAGE.impactHeading.description}
        />

        <dl className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT_FIGURES.map((figure) => {
            const Icon = IMPACT_ICONS[figure.id as keyof typeof IMPACT_ICONS] ?? Users

            return (
              <div
                key={figure.id}
                className="rounded-2xl border border-gold-500/20 bg-white p-5 text-center shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-gold-400/55 sm:p-6"
              >
                <span className="mx-auto grid size-10 place-items-center rounded-full bg-cream-100 text-brand-800 ring-1 ring-gold-500/25">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <dt className="mt-3 font-display text-3xl font-bold leading-none text-brand-800 sm:text-4xl">
                  {figure.value}
                </dt>
                <dd className="mt-2">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-gold-700">
                    {figure.label}
                  </span>
                  <span className="mt-2.5 block text-xs leading-relaxed text-muted">{figure.detail}</span>
                </dd>
              </div>
            )
          })}
        </dl>
      </div>
    </section>
  )
}
