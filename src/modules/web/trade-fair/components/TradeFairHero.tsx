import { useRef } from 'react'
import { CalendarDays, Clock, Download, MapPin, Store } from 'lucide-react'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import type { TradeFairPageData } from '../types'
import { ActionPill } from './ActionPill'
import { CountdownTimer } from './CountdownTimer'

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
 * Hero banner: full-bleed trade fair artwork on desktop, the event lockup,
 * plain meta details, two actions and the navy countdown bar below.
 */
export function TradeFairHero({ content }: TradeFairHeroProps) {
  const [titleFirst, titleRest] = splitTitle(content.name)
  const titleSponsor = content.partners.groups.find((group) => group.id === 'title')?.partners[0]
  const heroRef = useRef<HTMLElement>(null)
  const bannerRef = useRef<HTMLImageElement>(null)

  useGSAP(() => {
    const hero = heroRef.current
    if (!hero || prefersReducedMotion()) return

    // Staggered entrance for the lockup, quote, meta, actions, seal and countdown.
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

    // Travel the banner artwork a little slower than the page scroll.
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

  return (
    <section ref={heroRef} className="relative bg-atf-ivory">
      {/* Full-Width Widescreen Banner Container */}
      <div className="relative w-full overflow-hidden bg-[#f7f2ea] lg:min-h-[520px] xl:min-h-[560px] 2xl:min-h-[600px]">
        <img
          ref={bannerRef}
          src={content.hero.image}
          alt={content.hero.imageAlt}
          width={1699}
          height={670}
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 hidden size-full object-cover object-right-bottom lg:block"
        />

        {/* Soft paper fade over the left column so the lockup stays legible */}
        <div
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-atf-ivory via-atf-ivory/70 via-[42%] to-transparent lg:block"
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
                  href={content.links.stallBooking}
                  label="Book your stall"
                  icon={<Store className="size-4 shrink-0" aria-hidden="true" />}
                  variant="accent"
                />

                <a
                  href={content.links.brochure}
                  target="_blank"
                  rel="noreferrer"
                  className="atf-rise-sm inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-atf-navy ring-1 ring-inset ring-atf-navy/20 transition-colors hover:ring-atf-navy/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2"
                >
                  <Download className="size-4 shrink-0" aria-hidden="true" />
                  Download brochure
                </a>
              </div>
            </div>

            {/* Right Zone: Desktop Seal Badge + Mobile Showcase Card */}
            <div
              data-atf-hero-item
              className="atf-hero-init relative flex items-start justify-end lg:h-full"
            >
              <div className="relative w-full lg:hidden">
                <figure className="relative rounded-2xl bg-white p-2">
                  <img
                    src={content.hero.showcaseImage}
                    alt={content.hero.showcaseAlt}
                    width={1280}
                    height={720}
                    decoding="async"
                    className="aspect-[16/9] w-full rounded-xl object-cover"
                  />
                  <figcaption className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2.5 text-[11px] text-atf-slate">
                    <span>{content.organiser}</span>
                    <span>{content.venue.city}</span>
                  </figcaption>
                </figure>
                <div className="absolute -right-1 -top-4 z-10">
                  <EditionSealBadge src={content.hero.badgeImage} alt={content.hero.badgeAlt} />
                </div>
              </div>

              <div className="hidden lg:block">
                <EditionSealBadge src={content.hero.badgeImage} alt={content.hero.badgeAlt} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Countdown & Duration Bar — rides over the bottom edge of the banner on desktop */}
      <div
        data-atf-hero-item
        className="atf-hero-init relative z-20 mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6 sm:pb-8 lg:-mb-14 lg:-mt-14 lg:pb-0 lg:pt-0"
      >
        <CountdownTimer
          startIso={content.dates.isoStart}
          endIso={content.dates.isoEnd}
          duration={content.dates.duration}
          dateRangeShort={content.dates.short}
          eventName={content.name}
        />
      </div>
    </section>
  )
}
