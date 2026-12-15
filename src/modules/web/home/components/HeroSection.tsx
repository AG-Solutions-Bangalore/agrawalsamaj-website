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
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-100 via-cream-50 to-cream-50">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-10 size-72 rounded-full bg-gold-200/25 blur-3xl" />
        <div className="absolute right-0 top-0 hidden h-full w-1/2 opacity-[0.07] lg:block">
          <svg viewBox="0 0 400 400" className="size-full" fill="none">
            <circle cx="200" cy="200" r="170" stroke="#741524" strokeWidth="2" />
            <circle cx="200" cy="200" r="130" stroke="#741524" strokeWidth="2" />
            <circle cx="200" cy="200" r="90" stroke="#741524" strokeWidth="2" />
            {Array.from({ length: 16 }).map((_, index) => (
              <line
                key={index}
                x1="200"
                y1="200"
                x2={200 + 170 * Math.cos((index * Math.PI) / 8)}
                y2={200 + 170 * Math.sin((index * Math.PI) / 8)}
                stroke="#741524"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 md:grid-cols-[1.06fr_0.94fr] md:gap-7 md:pb-12 md:pt-10 lg:gap-10 lg:pb-16 lg:pt-14 xl:grid-cols-[1.02fr_0.98fr]">
        <div className="ask-rise min-w-0">
          <p className="flex items-start gap-2.5 text-[10px] font-bold uppercase leading-relaxed tracking-[0.2em] text-gold-600 sm:items-center sm:text-[11px] xl:tracking-[0.16em]">
            <span className="mt-1.5 h-px w-8 shrink-0 bg-gold-500 sm:mt-0" />
            {HERO_COPY.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-[2.5rem] font-bold leading-[1.08] text-brand-950 sm:text-5xl md:text-[2.625rem] md:leading-[1.06] lg:text-[3.4rem] xl:text-6xl">
            {HERO_COPY.titleLine1}
            <span className="mt-1 block italic text-brand-700">{HERO_COPY.titleLine2}</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base md:text-sm lg:text-base">
            {HERO_COPY.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink to={ROUTES.membership} size="lg">
              <Users className="size-4" /> {HERO_COPY.primaryCta}
            </ButtonLink>
            <ButtonLink
              to={ROUTES.donate}
              variant="outline"
              size="lg"
              className="border-brand-800/25 bg-white/80"
            >
              <Heart className="size-4 text-brand-700" /> {HERO_COPY.secondaryCta}
            </ButtonLink>
          </div>
          <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-4 gap-y-5 border-t border-gold-500/25 pt-6 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = statIconMap[stat.icon]
              return (
                <div key={stat.id} className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dd className="font-display text-lg font-bold leading-tight text-brand-900">{stat.value}</dd>
                    <dt className="mt-0.5 text-[11px] leading-snug text-muted">{stat.label}</dt>
                  </div>
                </div>
              )
            })}
          </dl>
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-[420px] sm:max-w-[460px] md:max-w-none lg:max-w-[500px]">
          <div
            className="absolute -right-3 -top-3 hidden h-[93%] w-[93%] rounded-t-[999px] rounded-b-[2.2rem] border-2 border-gold-400/50 sm:block"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/4.25] overflow-hidden rounded-t-[999px] rounded-b-[2.2rem] border-[6px] border-gold-200 bg-brand-900 shadow-card">
            {slide.image ? (
              <img key={slide.image} src={slide.image} alt={slide.alt} className="ask-fade size-full object-cover" />
            ) : (
              <div
                key={slide.caption}
                className="ask-fade relative flex size-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-brand-950 via-brand-800 to-brand-700 p-6 pb-16 text-center sm:p-8 sm:pb-16"
              >
                <div className="pointer-events-none absolute -right-12 -top-8 size-44 rounded-full border border-gold-400/20" aria-hidden="true" />
                <div className="pointer-events-none absolute -left-14 bottom-16 size-48 rounded-full border border-gold-400/15" aria-hidden="true" />
                <span className="relative grid size-16 place-items-center rounded-full border border-gold-300/50 bg-white/5 text-gold-200 shadow-card sm:size-20">
                  <Users className="size-7 sm:size-9" />
                </span>
                <p className="relative mt-4 max-w-[220px] font-display text-xl font-bold leading-snug text-cream-50 sm:mt-5 sm:max-w-[240px] sm:text-2xl">
                  {HERO_COPY.titleLine2}
                </p>
                <p className="relative mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">
                  {ORGANIZATION.shortName}
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950/75 via-transparent to-transparent" />
            <Link
              to={ROUTES.about}
              className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-full bg-brand-950/80 px-4 py-2.5 text-xs font-semibold text-cream-50 backdrop-blur transition hover:bg-brand-900 sm:bottom-4 sm:left-4 sm:right-4"
            >
              <span className="truncate">{slide.caption}</span>
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold-400 text-brand-950">
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
          </div>
          <div className="mt-2 flex justify-center gap-1 sm:mt-3">
            {slides.map((item, index) => (
              <button
                key={item.caption}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === active}
                className="group flex h-8 w-6 items-center justify-center"
              >
                <span
                  className={cn(
                    'block h-2 rounded-full transition-all',
                    index === active ? 'w-6 bg-brand-700' : 'w-2 bg-brand-900/20 group-hover:bg-brand-900/40',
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
