import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Users } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { HERO_COPY, ORGANIZATION, ROUTES, type HeroSlide, type HeroStat } from '@/constants'
import { cn } from '@/lib/utils'
import { statIconMap } from './icon-map'

interface HeroSectionProps {
  slides: HeroSlide[]
  stats: HeroStat[]
}

export function HeroSection({ slides, stats }: HeroSectionProps) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [slides.length])

  const slide = slides[active % slides.length]
  if (!slide) return null

  return (
    <section className="relative w-full overflow-hidden bg-cream-50">
      {/* Full-width heritage temple, sweeping gold curve, and mandala parchment background */}
      <div className="pointer-events-none absolute inset-0 w-full select-none" aria-hidden="true">
        <img
          src={HERO_COPY.backgroundImage}
          alt=""
          className="h-full w-full object-cover object-center opacity-65 sm:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-cream-50/45 via-transparent to-transparent md:from-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-cream-100/40 to-transparent" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-10 pt-8 sm:px-6 md:grid-cols-[1.02fr_0.98fr] md:gap-8 md:pb-12 md:pt-10 lg:gap-10 lg:pb-14 lg:pt-12">
        <div className="ask-rise min-w-0">
          <p className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-600 ">
            
            <span>{HERO_COPY.eyebrow}</span>
          
          </p>
          <h1 className="mt-4 font-display text-[2.35rem] font-bold leading-[1.1] text-ink sm:text-5xl md:text-[2.65rem] lg:text-[3.35rem] xl:text-[3.6rem]">
            {HERO_COPY.titleLine1}
            <span className="mt-1 block text-brand-700">{HERO_COPY.titleLine2}</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
            {HERO_COPY.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink
              to={ROUTES.membership}
              size="lg"
              className="bg-gradient-to-r from-brand-700 to-brand-900 shadow-card hover:from-brand-800 hover:to-brand-950"
            >
              <Users className="size-4" /> {HERO_COPY.primaryCta}
            </ButtonLink>
            <ButtonLink
              to={ROUTES.donate}
              variant="outline"
              size="lg"
              className="border-brand-800/20 bg-cream-100/90 text-brand-900 hover:bg-brand-50"
            >
              <Heart className="size-4 text-brand-700" /> {HERO_COPY.secondaryCta}
            </ButtonLink>
          </div>
          <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 border-t border-gold-500/25 pt-5 xl:grid-cols-4 xl:gap-x-0">
            {stats.map((stat, index) => {
              const Icon = statIconMap[stat.icon]
              return (
                <div
                  key={stat.id}
                  className={cn(
                    'flex min-w-0 flex-col-reverse gap-2 xl:px-4',
                    index > 0 && 'xl:border-l xl:border-gold-500/25',
                    index === 0 && 'xl:pl-0',
                    index === stats.length - 1 && 'xl:pr-0',
                  )}
                >
                  <dt className="text-[11px] leading-snug text-muted">{stat.label}</dt>
                  <dd className="flex items-center gap-2 font-display text-[1.7rem] font-bold leading-none text-brand-800">
                    <Icon className="size-4 shrink-0 text-gold-600" aria-hidden="true" />
                    {stat.value}
                  </dd>
                </div>
              )
            })}
          </dl>
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-[520px] md:max-w-none">
          {/* Outer golden crescent accent */}
          <div
            className="pointer-events-none absolute -bottom-2 -left-3 -top-2 right-3 hidden rounded-l-[11rem] rounded-r-[2.4rem] border-2 border-gold-400/60 sm:block lg:rounded-l-[14rem]"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/3.15] overflow-hidden rounded-l-[9rem] rounded-r-[2rem] border-[5px] border-gold-400 bg-brand-900 shadow-card sm:rounded-l-[11rem] lg:rounded-l-[14rem]">
            {slide.image ? (
              <img key={slide.image} src={slide.image} alt={slide.alt} className="ask-fade size-full object-cover" />
            ) : (
              <div
                key={slide.caption}
                className="ask-fade relative flex size-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-brand-950 via-brand-800 to-brand-700 p-6 pb-16 text-center"
              >
                <span className="relative grid size-16 place-items-center rounded-full border border-gold-300/50 bg-white/5 text-gold-200 shadow-card">
                  <Users className="size-8" />
                </span>
                <p className="relative mt-4 max-w-[240px] font-display text-xl font-bold leading-snug text-cream-50">
                  {HERO_COPY.titleLine2}
                </p>
                <p className="relative mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">
                  {ORGANIZATION.shortName}
                </p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/75 via-transparent to-transparent" />
            <Link
              to={ROUTES.about}
              className="absolute bottom-3.5 right-3.5 inline-flex max-w-[calc(100%-2.5rem)] items-center gap-3 rounded-full bg-brand-950/85 py-1.5 pl-4 pr-1.5 text-xs font-semibold text-cream-50 shadow-card backdrop-blur-sm transition hover:bg-brand-900 sm:bottom-4 sm:right-4"
            >
              <span className="truncate">{slide.caption}</span>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-cream-50 text-brand-800">
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
          </div>
          <div className="mt-3 flex justify-center gap-1.5">
            {slides.map((item, index) => (
              <button
                key={item.caption}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === active}
                className="group flex h-6 items-center justify-center px-0.5"
              >
                <span
                  className={cn(
                    'block h-2.5 rounded-full transition-all',
                    index === active ? 'w-2.5 bg-brand-800' : 'w-2.5 bg-brand-900/20 group-hover:bg-brand-900/40',
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
