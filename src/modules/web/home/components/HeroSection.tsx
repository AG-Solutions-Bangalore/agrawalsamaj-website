import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Landmark, Users } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import {
  DONATE_URL,
  HERO_COPY,
  ORGANIZATION,
  ROUTES,
  type HeroSlide,
  type HeroStat,
} from '@/constants'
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
      {/* Desktop full-width heritage temple, sweeping gold curve, and mandala parchment background */}
      <div className="pointer-events-none absolute inset-0 hidden w-full select-none md:block" aria-hidden="true">
        <img
          src={HERO_COPY.backgroundImage}
          alt=""
          width={1920}
          height={740}
          decoding="async"
          fetchPriority="low"
          className="h-full w-full object-cover object-center opacity-100"
        />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-cream-100/40 to-transparent" />
      </div>

      {/* Mobile hero image: single full-width slide with smooth bottom gradient fade */}
      <div className="relative aspect-[4/3.3] w-full max-h-[500px] overflow-hidden md:hidden">
        {slide.image ? (
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            title={slide.caption}
            width={1152}
            height={864}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="ask-fade size-full object-cover object-top"
          />
        ) : (
          <div className="size-full bg-gradient-to-br from-brand-950 via-brand-800 to-brand-700" />
        )}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-brand-950/35 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-cream-50 via-cream-50/85 to-transparent"
          aria-hidden="true"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-gold-300/40 bg-brand-950/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-100 backdrop-blur-sm">
          <Landmark className="size-3 text-gold-300" aria-hidden="true" />
          {ORGANIZATION.logoTagline}
        </span>
        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-cream-50/25 bg-brand-950/50 px-2 py-1.5 backdrop-blur-sm">
          {slides.map((item, index) => (
            <button
              key={item.caption}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === active}
              className="group -my-1 flex h-7 min-w-7 items-center justify-center px-1"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-all',
                  index === active ? 'w-4 bg-gold-300' : 'w-1.5 bg-cream-50/55 group-hover:bg-cream-50/85',
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-10 flex max-w-7xl flex-col px-4 pb-2 sm:-mt-12 sm:px-6 md:mt-0 md:grid md:grid-cols-[1.02fr_0.98fr] md:items-center md:gap-8 md:pb-12 md:pt-10 lg:gap-10 lg:pb-14 lg:pt-12">
        <div className="ask-rise min-w-0">
          <p className="hidden items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-600 md:flex">
            <span>{HERO_COPY.eyebrow}</span>
          </p>
          <h1 className="font-display text-[clamp(1.15rem,6.3vw,1.55rem)] font-bold leading-[1.1] text-ink sm:text-[2.5rem] md:mt-4 md:text-[2.65rem] lg:text-[3.35rem] xl:text-[3.6rem]">
            {HERO_COPY.titleLine1}
            <span className="mt-1 block italic text-brand-700 md:not-italic">{HERO_COPY.titleLine2}</span>
          </h1>
          <p className="mt-3 max-w-xl text-[12px] leading-relaxed text-ink-soft sm:text-base md:mt-4">
            {HERO_COPY.description}
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3 md:mt-6">
            <ButtonLink
              to={ROUTES.membership}
              size="lg"
              aria-label={HERO_COPY.primaryCta}
              className="group glass-border liquid-glass w-full justify-center bg-gradient-to-r from-brand-700 to-brand-900 text-cream-50 shadow-card hover:from-brand-800 hover:to-brand-950 sm:w-auto"
            >
              <Users className="size-4 shrink-0" aria-hidden="true" />
              <span
                className="relative inline-block h-[1.35em] overflow-hidden leading-[1.35]"
                aria-hidden="true"
              >
                <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                  <span className="block leading-[1.35]">{HERO_COPY.primaryCta}</span>
                  <span className="block leading-[1.35]">{HERO_COPY.primaryCta}</span>
                </span>
              </span>
            </ButtonLink>
            <ButtonLink
              to={DONATE_URL}
              variant="outline"
              size="lg"
              className="w-full justify-center border-brand-800/25 bg-white/90 text-brand-900 hover:border-brand-800/40 hover:bg-brand-50 sm:w-auto md:bg-cream-100/90"
            >
              <Heart className="size-4 text-brand-700" /> {HERO_COPY.secondaryCta}
            </ButtonLink>
          </div>
          {/* Mobile infinite 1-line stats carousel */}
          <div className="ask-marquee-wrap mt-5 overflow-hidden border-t border-gold-500/25 pt-3.5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] md:hidden">
            <div className="ask-marquee flex w-max items-center">
              {[0, 1].map((dup) => (
                <dl
                  key={dup}
                  aria-hidden={dup === 1 || undefined}
                  className="flex shrink-0 items-center"
                >
                  {stats.map((stat) => {
                    const Icon = statIconMap[stat.icon]
                    return (
                      <div
                        key={`${dup}-${stat.id}`}
                        className="flex shrink-0 items-center gap-2 border-r border-gold-500/25 px-4 whitespace-nowrap"
                      >
                        <Icon className="size-3.5 shrink-0 text-gold-600" aria-hidden="true" />
                        <dd className="font-display text-base font-bold leading-none text-brand-800">{stat.value}</dd>
                        <dt className="text-[11px] font-medium text-muted">{stat.label}</dt>
                      </div>
                    )
                  })}
                </dl>
              ))}
            </div>
          </div>

          {/* Desktop 2/4-column stats grid */}
          <dl className="mt-8 hidden max-w-2xl grid-cols-2 gap-x-6 gap-y-5 border-t border-gold-500/25 pt-5 md:grid xl:grid-cols-4 xl:gap-x-0">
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

        {/* Desktop arched hero carousel (hidden on mobile to prevent duplicate image) */}
        <div className="relative hidden min-w-0 md:block">
          {/* Outer golden crescent accent */}
          <div
            className="pointer-events-none absolute -bottom-2 -left-3 -top-2 right-3 rounded-l-[11rem] rounded-r-[2.4rem] border-2 border-gold-400/60 lg:rounded-l-[14rem]"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/3.15] overflow-hidden rounded-l-[11rem] rounded-r-[2rem] border-[5px] border-gold-400 bg-brand-900 shadow-card lg:rounded-l-[14rem]">
            {slide.image ? (
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.alt}
                title={slide.caption}
                width={1152}
                height={864}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="ask-fade size-full object-cover"
              />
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
              className="absolute bottom-4 right-4 inline-flex max-w-[calc(100%-2.5rem)] items-center gap-3 rounded-full bg-brand-950/85 py-1.5 pl-4 pr-1.5 text-xs font-semibold text-cream-50 shadow-card backdrop-blur-sm transition hover:bg-brand-900"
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
                className="group -my-1 flex h-7 min-w-7 items-center justify-center px-1"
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
