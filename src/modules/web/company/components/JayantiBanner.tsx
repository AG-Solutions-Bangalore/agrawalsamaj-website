import { CalendarDays, Sparkles, Sun } from 'lucide-react'
import { AGRASEN_JAYANTI } from '@/constants'

export function JayantiBanner() {
  return (
    <section className="pb-12 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-gold-400/45 bg-gradient-to-br from-gold-100 via-cream-50 to-cream-100 p-6 shadow-soft sm:p-8">
          <div
            className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full border border-gold-500/20"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-4 -top-8 size-40 rounded-full border border-gold-500/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 left-1/3 size-44 rounded-full bg-brand-700/[0.06] blur-2xl"
            aria-hidden="true"
          />

          <div className="relative grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
            <div className="flex items-start gap-4">
              <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 text-gold-200 shadow-card">
                <Sun className="size-6" aria-hidden="true" />
                <Sparkles
                  className="absolute -right-2 -top-2 size-4 text-gold-600"
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-700">
                  {AGRASEN_JAYANTI.eyebrow}
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold leading-tight text-brand-900 sm:text-4xl">
                  {AGRASEN_JAYANTI.title}
                </h2>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-brand-800">
                  <CalendarDays className="size-3.5 shrink-0 text-gold-600" aria-hidden="true" />
                  {AGRASEN_JAYANTI.highlight}
                </p>
              </div>
            </div>

            <div className="border-t border-gold-500/20 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="text-sm font-semibold leading-relaxed text-brand-900">
                {AGRASEN_JAYANTI.description}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{AGRASEN_JAYANTI.detail}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
