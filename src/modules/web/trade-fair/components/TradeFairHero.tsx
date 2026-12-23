import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, createTimeline } from 'animejs'
import { CalendarDays, Clock, Download, MapPin, Store } from 'lucide-react'
import { BookingDialog } from '@/components/common'
import { cn } from '@/lib/utils'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import type { TradeFairPageData } from '../types'
import { ActionPill } from './ActionPill'
import { CountUp } from './CountUp'
import { CountdownTimer } from './CountdownTimer'
import { TradeFairIcon } from './icon-map'

interface TradeFairHeroProps {
  content: TradeFairPageData
}

function splitTitle(name: string): [string, string] {
  const index = name.indexOf(' ')
  if (index === -1) return [name, '']
  return [name.slice(0, index), name.slice(index + 1)]
}

function EditionSealBadge({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={128}
      height={128}
      decoding="async"
      className="atf-seal-float size-[92px] select-none object-contain sm:size-[108px] xl:size-[122px]"
    />
  )
}

/**
 * Agrawal Trade Fair 2.0 hero.
 * - Small screens: photo-first header with overlapping content, buttons and
 *   highlight stats (mirrors the home page hero).
 * - Large screens: the full-bleed artwork banner with the event lockup and
 *   the edition seal; the countdown strip straddles the banner's bottom edge.
 */
export function TradeFairHero({ content }: TradeFairHeroProps) {
  const [titleFirst, titleRest] = splitTitle(content.name)
  const titleSponsor = content.partners.groups.find((group) => group.id === 'title')?.partners[0]
  const heroRef = useRef<HTMLElement>(null)
  const bannerRef = useRef<HTMLImageElement>(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const [bookingOpen, setBookingOpen] = useState(false)

  const slides = [
    { image: content.hero.showcaseImage, alt: content.hero.showcaseAlt },
    ...content.hero.sideImages.map((item) => ({ image: item.image, alt: item.alt })),
  ]
  const slide = slides[activeSlide % slides.length] ?? {
    image: content.hero.showcaseImage,
    alt: content.hero.showcaseAlt,
  }

  // Rotate the small-screen photo gently, only when it is actually shown.
  useEffect(() => {
    if (slides.length <= 1 || prefersReducedMotion()) return
    const timer = window.setInterval(() => {
      if (window.matchMedia('(min-width: 1024px)').matches) return
      setActiveSlide((index) => (index + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [slides.length])

  useGSAP(() => {
    const hero = heroRef.current
    if (!hero || prefersReducedMotion()) return

    // Staggered entrance for the lockup, quote, meta, actions, stats and seal.
    const items = Array.from(hero.querySelectorAll<HTMLElement>('[data-atf-hero-item]'))
    if (items.length > 0) {
      gsap.fromTo(
        items,
        { autoAlpha: 0, y: 22 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          delay: 0.05,
          clearProps: 'transform',
        },
      )
    }

    // Travel the desktop banner artwork a little slower than the page scroll.
    const banner = bannerRef.current
    if (banner) {
      gsap.fromTo(
        banner,
        { yPercent: -2, scale: 1.06 },
        {
          yPercent: 2,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        },
      )
    }
  }, { scope: heroRef })

  // Anime.js cross-fade and spring the small-screen carousel when the slide changes.
  useLayoutEffect(() => {
    const hero = heroRef.current
    if (!hero || prefersReducedMotion()) return
    const image = hero.querySelector<HTMLElement>('[data-atf-mobile-slide]')
    if (!image) return

    const dots = Array.from(hero.querySelectorAll<HTMLElement>('[data-atf-slide-dot]'))
    const activeDot = dots[activeSlide]
    const dotAnimation = activeDot
      ? animate(activeDot, {
          scale: [0.65, 1],
          duration: 520,
          ease: 'outBack(1.8)',
        })
      : null

    const timeline = createTimeline({ defaults: { ease: 'outQuart' } })
    timeline.add(image, {
      opacity: [0, 1],
      scale: [1.035, 1],
      x: [8, 0],
      duration: 560,
    })

    return () => {
      timeline.revert()
      dotAnimation?.revert()
    }
  }, [activeSlide])

  return (
    <section ref={heroRef} className="relative bg-atf-ivory">
      {/* ----------------------------------------------------------------- */}
      {/* Small screens: home-page-style photo-first hero                    */}
      {/* ----------------------------------------------------------------- */}
      <div className="lg:hidden">
        <div className="relative aspect-[4/3.3] max-h-[500px] w-full overflow-hidden bg-[#f7f2ea]">
          <img
            key={slide.image}
            data-atf-mobile-slide
            src={slide.image}
            alt={slide.alt}
            width={1152}
            height={864}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="size-full object-cover object-top"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-atf-navy/40 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-atf-ivory via-atf-ivory/85 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute left-3 top-3">
            <EditionSealBadge src={content.hero.badgeImage} alt={content.hero.badgeAlt} />
          </div>
          {slides.length > 1 ? (
            <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-atf-navy/50 px-2 py-1.5 backdrop-blur-sm">
              {slides.map((item, index) => (
                <button
                  key={item.image}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Show slide ${index + 1}`}
                  aria-current={index === activeSlide}
                  className="-my-1 flex h-7 min-w-7 items-center justify-center px-1"
                >
                  <span
                    data-atf-slide-dot
                    className={cn(
                      'block h-1.5 rounded-full transition-all',
                      index === activeSlide
                        ? 'w-4 bg-atf-amber'
                        : 'w-1.5 bg-white/55 hover:bg-white/85',
                    )}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative z-10 mx-auto -mt-10 flex max-w-7xl flex-col px-4 pb-2 sm:-mt-12 sm:px-6">
          {/* Title sponsor lockup + edition */}
          <div data-atf-hero-item className="atf-hero-init flex flex-wrap items-center gap-2.5">
            {titleSponsor ? (
              <>
                <div className="rounded-xl bg-white px-3 py-2 shadow-[0_1px_0_rgb(16_29_63/0.06)] ring-1 ring-atf-navy/10">
                  {titleSponsor.logo ? (
                    <img
                      src={titleSponsor.logo}
                      alt={`${titleSponsor.name} — Title Sponsor`}
                      width={220}
                      height={108}
                      className="h-9 w-auto object-contain sm:h-11"
                    />
                  ) : (
                    <span className="font-sans text-lg font-semibold text-atf-navy">
                      {titleSponsor.name}
                    </span>
                  )}
                </div>
                <span className="rounded-md bg-atf-saffron px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">
                  Sponsors
                </span>
              </>
            ) : null}
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-atf-saffron-dark">
              {content.edition}
            </span>
          </div>

          <h1
            data-atf-hero-item
            aria-label={content.name}
            className="atf-hero-init mt-3 font-sans text-[clamp(1.9rem,7vw,2.6rem)] font-semibold uppercase leading-[1.02] tracking-[-0.03em] text-atf-navy sm:text-[3rem]"
          >
            <span>{titleFirst}</span>
            {titleRest ? <span className="block text-atf-saffron-dark">{titleRest}</span> : null}
          </h1>

          <p
            data-atf-hero-item
            className="atf-hero-init mt-2 text-[13px] font-medium text-atf-slate sm:text-[15px]"
          >
            {content.tagline}
          </p>

          <p
            data-atf-hero-item
            className="atf-hero-init mt-3 max-w-xl text-[13px] leading-relaxed text-atf-slate sm:text-sm"
          >
            “{content.quote}”
          </p>

          {/* Compact event meta */}
          <dl
            data-atf-hero-item
            className="atf-hero-init mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-atf-slate"
          >
            <div className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5 shrink-0 text-atf-saffron-dark" aria-hidden="true" />
              <dt className="sr-only">Dates</dt>
              <dd className="font-medium text-atf-navy">{content.dates.display}</dd>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-atf-saffron-dark" aria-hidden="true" />
              <dt className="sr-only">Venue</dt>
              <dd className="font-medium text-atf-navy">
                {content.venue.name}, {content.venue.city}
              </dd>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 shrink-0 text-atf-saffron-dark" aria-hidden="true" />
              <dt className="sr-only">Hours</dt>
              <dd className="font-medium text-atf-navy">{content.timings}</dd>
            </div>
          </dl>

          {/* Actions */}
          <div
            data-atf-hero-item
            className="atf-hero-init mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3"
          >
            <ActionPill
              onClick={() => setBookingOpen(true)}
              label="Book your stall"
              icon={<Store className="size-4 shrink-0" aria-hidden="true" />}
              variant="accent"
              className="w-full justify-between sm:w-auto"
            />

            <a
              href={content.links.brochure}
              target="_blank"
              rel="noreferrer"
              data-atf-magnetic
              className="atf-rise-sm inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-atf-navy ring-1 ring-inset ring-atf-navy/20 transition-colors hover:ring-atf-navy/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2 sm:w-auto"
            >
              <Download className="size-4 shrink-0" aria-hidden="true" />
              Download brochure
            </a>
          </div>

          {/* Highlights as the hero stats row */}
          <dl
            data-atf-hero-item
            className="atf-hero-init mt-7 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-atf-navy/10 pt-5 text-center sm:grid-cols-4"
          >
            {content.highlights.map((stat) => (
              <div
                key={stat.id}
                className="flex min-w-0 flex-col-reverse items-center justify-center gap-2 px-1"
              >
                <dt className="text-[11px] leading-snug text-atf-slate">{stat.label}</dt>
                <dd className="flex max-w-full items-center justify-center gap-1.5 whitespace-nowrap font-sans text-[clamp(0.95rem,4.1vw,1.35rem)] font-semibold leading-none text-atf-navy sm:gap-2 sm:text-[1.45rem]">
                  <TradeFairIcon
                    name={stat.icon}
                    className="size-3.5 shrink-0 text-atf-saffron-dark sm:size-4"
                  />
                  <CountUp value={stat.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* Large screens: full-bleed artwork banner with lockup + seal        */}
      {/* ----------------------------------------------------------------- */}
      <div className="relative hidden w-full overflow-hidden bg-[#f7f2ea] lg:block lg:min-h-[520px] xl:min-h-[560px] 2xl:min-h-[600px]">
        <img
          ref={bannerRef}
          src={content.hero.image}
          alt={content.hero.imageAlt}
          width={1699}
          height={670}
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 size-full object-cover object-right-bottom"
        />

        {/* Soft paper fade over the left column so the lockup stays legible */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-atf-ivory via-atf-ivory/70 via-[42%] to-transparent"
          style={{
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 94%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 94%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto flex h-full min-h-[inherit] max-w-7xl items-center px-4 py-6 sm:px-6 sm:py-7 lg:pb-28 lg:pt-8">
          <div className="grid w-full items-center gap-6 lg:grid-cols-[1.42fr_0.58fr] lg:gap-6 xl:grid-cols-[1.46fr_0.54fr]">
            {/* Left Overlay Content */}
            <div className="relative z-10 lg:max-w-[720px] xl:max-w-[780px]">
              {/* SATTVA Sponsors + Agrawal Trade Fair 2.0 Lockup */}
              <div
                data-atf-hero-item
                className="atf-hero-init flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 xl:gap-5"
              >
                {titleSponsor ? (
                  <div className="flex shrink-0 flex-col items-start sm:items-center">
                    <div className="rounded-xl bg-white px-3.5 py-2 xl:px-4 xl:py-2.5">
                      {titleSponsor.logo ? (
                        <img
                          src={titleSponsor.logo}
                          alt={`${titleSponsor.name} — Title Sponsor`}
                          width={220}
                          height={108}
                          className="h-14 w-auto object-contain sm:h-[68px] xl:h-20"
                        />
                      ) : (
                        <span className="font-sans text-xl font-semibold text-atf-navy">
                          {titleSponsor.name}
                        </span>
                      )}
                    </div>
                    <span className="-mt-1 rounded-md bg-atf-saffron px-3 py-0.5 text-[10px] font-medium text-white xl:text-[11px]">
                      Sponsors
                    </span>
                  </div>
                ) : null}

                <div className="hidden h-16 w-px bg-atf-navy/15 sm:block xl:h-20" aria-hidden="true" />

                <div>
                  <h1
                    aria-label={content.name}
                    className="font-sans text-[clamp(1.9rem,4.3vw,3.7rem)] font-semibold uppercase leading-[1.02] tracking-[-0.03em] text-atf-navy"
                  >
                    <span>{titleFirst}</span>
                    {titleRest ? (
                      <span className="block text-atf-saffron-dark">{titleRest}</span>
                    ) : null}
                  </h1>
                  <p className="mt-2 text-[13px] font-medium text-atf-slate sm:text-[15px] xl:text-lg">
                    {content.tagline}
                  </p>
                </div>
              </div>

              <p
                data-atf-hero-item
                className="atf-hero-init mt-3 max-w-2xl text-sm leading-relaxed text-atf-slate sm:text-base xl:mt-4 xl:text-[17px]"
              >
                “{content.quote}”
              </p>

              {/* Event Meta */}
              <dl
                data-atf-hero-item
                className="atf-hero-init mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6 xl:mt-5"
              >
                <div className="flex items-start gap-2.5">
                  <CalendarDays
                    className="mt-0.5 size-4 shrink-0 text-atf-saffron-dark xl:size-[18px]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] text-atf-slate xl:text-xs">Dates</dt>
                    <dd className="mt-0.5 text-[13px] font-medium leading-snug text-atf-navy xl:text-sm">
                      {content.dates.display}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-atf-saffron-dark xl:size-[18px]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] text-atf-slate xl:text-xs">Venue</dt>
                    <dd className="mt-0.5 text-[13px] font-medium leading-snug text-atf-navy xl:text-sm">
                      {content.venue.name}, {content.venue.city}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock
                    className="mt-0.5 size-4 shrink-0 text-atf-saffron-dark xl:size-[18px]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] text-atf-slate xl:text-xs">Hours</dt>
                    <dd className="mt-0.5 text-[13px] font-medium leading-snug text-atf-navy xl:text-sm">
                      {content.timings}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Hero Actions */}
              <div
                data-atf-hero-item
                className="atf-hero-init mt-5 flex flex-wrap items-center gap-3 xl:mt-6"
              >
                <ActionPill
                  onClick={() => setBookingOpen(true)}
                  label="Book your stall"
                  icon={<Store className="size-4 shrink-0" aria-hidden="true" />}
                  variant="accent"
                />

                <a
                  href={content.links.brochure}
                  target="_blank"
                  rel="noreferrer"
                  data-atf-magnetic
                  className="atf-rise-sm inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-atf-navy ring-1 ring-inset ring-atf-navy/20 transition-colors hover:ring-atf-navy/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2"
                >
                  <Download className="size-4 shrink-0" aria-hidden="true" />
                  Download brochure
                </a>
              </div>
            </div>

            {/* Right Zone: Edition Seal Badge */}
            <div
              data-atf-hero-item
              className="atf-hero-init relative flex items-start justify-end lg:h-full"
            >
              <EditionSealBadge src={content.hero.badgeImage} alt={content.hero.badgeAlt} />
            </div>
          </div>
        </div>
      </div>

      {/* Countdown & Duration Bar — straddles the banner bottom on large screens */}
      <div
        data-atf-hero-item
        className="atf-hero-init relative z-20 mx-auto max-w-4xl px-4 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:-mb-14 lg:-mt-14 lg:px-0 lg:pb-0 lg:pt-0"
      >
        <CountdownTimer
          startIso={content.dates.isoStart}
          endIso={content.dates.isoEnd}
          duration={content.dates.duration}
          dateRangeShort={content.dates.short}
          eventName={content.name}
        />
      </div>

      <BookingDialog open={bookingOpen} onOpenChange={setBookingOpen} />
    </section>
  )
}
