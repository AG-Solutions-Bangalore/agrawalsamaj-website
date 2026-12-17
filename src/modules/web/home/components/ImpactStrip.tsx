import { Landmark, Sparkles } from 'lucide-react'
import { AGRASEN_JAYANTI, IMPACT_FIGURES, ORGANIZATION } from '@/constants'

export function ImpactStrip() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 py-12 text-cream-50 sm:py-14">
      <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-gold-400/20" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 size-72 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-gold-300">
              <Sparkles className="size-3.5" /> Agrawal Community Impact
            </p>
            <h2 className="mt-2 font-display text-[clamp(1rem,5vw,1.5rem)] font-bold max-sm:whitespace-nowrap sm:text-3xl">A Legacy of Enterprise & Seva</h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-cream-100/75">
            Representing roughly 1% of India’s population, the Agrawal community contributes significantly to the
            nation’s economy and social welfare.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {IMPACT_FIGURES.map((figure) => (
            <div key={figure.id} className="rounded-2xl border border-gold-400/20 bg-white/5 p-5 backdrop-blur-sm">
              <p className="font-display text-3xl font-bold text-gold-300">{figure.value}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-cream-100/75">{figure.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-gold-400/20 bg-brand-950/40 p-4 text-xs text-cream-100/80 sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-2 font-semibold text-gold-200">
            <Landmark className="size-4" /> {AGRASEN_JAYANTI.title}
          </span>
          <span>{AGRASEN_JAYANTI.description}</span>
        </div>
        <p className="mt-4 text-[11px] text-cream-200/55">{ORGANIZATION.name}</p>
      </div>
    </section>
  )
}
