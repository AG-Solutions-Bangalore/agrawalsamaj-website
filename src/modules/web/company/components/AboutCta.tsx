import { ArrowRight, Heart, Phone, Users } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { ABOUT_PAGE } from '@/constants'

export function AboutCta() {
  const { cta } = ABOUT_PAGE

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 py-12 text-cream-50 sm:py-16">
      <div
        className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full border border-gold-400/20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -right-16 size-80 rounded-full bg-gold-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-gold-300">
          <span className="h-px w-6 bg-gold-300/70" aria-hidden="true" />
          {cta.eyebrow}
          <span className="h-px w-6 bg-gold-300/70" aria-hidden="true" />
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
          {cta.title}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-cream-100/80 sm:text-base">
          {cta.description}
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink to={cta.primary.to} variant="gold" size="lg" className="w-full justify-center sm:w-auto">
            <Users className="size-4" aria-hidden="true" /> {cta.primary.label}
          </ButtonLink>
          <ButtonLink
            to={cta.secondary.to}
            variant="outline"
            size="lg"
            className="w-full justify-center sm:w-auto"
          >
            <Heart className="size-4 text-brand-700" aria-hidden="true" /> {cta.secondary.label}
          </ButtonLink>
          <ButtonLink
            to={cta.tertiary.to}
            variant="ghost"
            size="lg"
            className="w-full justify-center text-cream-50 hover:bg-white/10 sm:w-auto"
          >
            <Phone className="size-4" aria-hidden="true" /> {cta.tertiary.label}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
