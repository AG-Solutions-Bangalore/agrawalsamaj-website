import { ArrowRight, CalendarDays, Clock, Download, MapPin, Store, Users } from 'lucide-react'
import type { TradeFairPageData } from '../types'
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
      className="atf-float size-[92px] object-contain drop-shadow-[0_10px_20px_rgba(16,29,63,0.32)] select-none sm:size-[112px] xl:size-[126px]"
    />
  )
}

/**
 * Full-width panoramic Hero Banner matching the annotated reference banner layout,
 * with crisp overlaid HTML lockup, metadata, action buttons, scalloped edition badge,
 * and full-width dark navy Countdown Banner below.
 */
export function TradeFairHero({ content }: TradeFairHeroProps) {
  const [titleFirst, titleRest] = splitTitle(content.name)
  const titleSponsor = content.partners.groups.find((group) => group.id === 'title')?.partners[0]

  return (
    <section className="relative min-h-screen overflow-hidden bg-white">
      {/* Full-Width Widescreen Banner Container */}
      <div className="relative w-full overflow-hidden bg-gradient-to-b from-white via-[#fffdfa] to-[#fff8f0] lg:min-h-[calc(100svh-102px)]">
        <img
          src={content.hero.image}
          alt={content.hero.imageAlt}
          width={1699}
          height={670}
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 hidden size-full object-cover object-right-bottom lg:block"
        />

        {/* Subtle pure-white top-left readability fade leaving bottom skyline & right curve crisp */}
        <div
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-white/85 via-white/45 via-[44%] to-transparent lg:block"
          style={{
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 92%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 92%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto flex h-full min-h-[inherit] max-w-[1400px] items-center px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-9 lg:px-10 lg:pb-16 lg:pt-12 xl:px-12 xl:pb-20 xl:pt-14">
          <div className="grid w-full items-center gap-8 lg:grid-cols-[1.42fr_0.58fr] xl:grid-cols-[1.46fr_0.54fr]">
            {/* Left Overlay Content strictly confined left of the 58% S-curve */}
            <div className="ask-rise relative z-10 lg:max-w-[760px] xl:max-w-[900px]">
              {/* SATTVA Presents + AGRAWAL TRADE FAIR 2.0 Lockup */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5 xl:gap-6">
                {titleSponsor ? (
                  <div className="flex shrink-0 flex-col items-start sm:items-center">
                    <div className="rounded-xl bg-white/95 px-3 py-1.5 xl:px-4 xl:py-2">
                      {titleSponsor.logo ? (
                        <img
                          src={titleSponsor.logo}
                          alt={`${titleSponsor.name} — Title Sponsor`}
                          width={132}
                          height={64}
                          className="h-[42px] w-auto object-contain sm:h-[50px] xl:h-[65px]"
                        />
                      ) : (
                        <span className="font-sans text-xl font-extrabold text-atf-navy">
                          {/* {titleSponsor.name} */}
                        </span>
                      )}
                    </div>
                    <span className="-mt-2 inline-flex items-center rounded bg-gradient-to-r from-[#dc440a] via-atf-saffron to-[#f58529] px-3.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white shadow-sm xl:px-4 xl:py-1 xl:text-xs">
                      Presents
                    </span>
                  </div>
                ) : null}

                <div className="hidden h-20 w-px bg-atf-navy/25 sm:block xl:h-28" aria-hidden="true" />

                <div>
                  <h1
                    aria-label={content.name}
                    className="font-sans text-[clamp(1.9rem,4.5vw,4.06rem)] font-black uppercase leading-[0.98] tracking-tight text-atf-navy"
                  >
                    <span className="flex items-center gap-2.5 xl:gap-3.5">
                      <span>{titleFirst}</span>
                      <svg
                        className="size-[30px] shrink-0 text-atf-saffron sm:size-[34px] xl:size-[46px]"
                        viewBox="0 0 48 28"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 22C12 19 18 11 26 14C32 16 37 10 43 5M43 5L35 5.5M43 5L42 13"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    {titleRest ? (
                      <span className="block text-[#eb540b]">{titleRest}</span>
                    ) : null}
                  </h1>
                  <p className="mt-1.5 text-[12px] font-extrabold text-atf-navy sm:text-[14px] xl:mt-2.5 xl:text-[22px]">
                    {content.tagline}
                  </p>
                </div>
              </div>

              <p className="mt-5 max-w-2xl text-[11px] font-bold italic leading-relaxed text-atf-navy/90 sm:text-[12.5px] xl:mt-6 xl:max-w-3xl xl:text-[20px]">
                “{content.quote}”
              </p>

              {/* 3 Compact Event Meta Items */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_1.45fr_1fr] sm:gap-4 xl:mt-7 xl:gap-5">
                <div className="flex items-center gap-2.5 rounded-xl bg-white/90 p-2 shadow-sm sm:bg-transparent sm:p-0 sm:shadow-none xl:gap-3.5">
                  <span className="grid size-[32px] shrink-0 place-items-center rounded-lg border border-atf-saffron/40 bg-white text-atf-saffron shadow-sm xl:size-[44px] xl:rounded-xl">
                    <CalendarDays className="size-4 xl:size-[22px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="text-[10px] font-extrabold text-atf-navy sm:text-[11px] xl:text-[14px]">
                      23rd &amp; 24th
                    </p>
                    <p className="text-[10px] font-bold text-atf-slate sm:text-[11px] xl:text-[14px]">
                      January, 2027
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-white/90 p-2 shadow-sm sm:bg-transparent sm:p-0 sm:shadow-none xl:gap-3.5">
                  <span className="grid size-[32px] shrink-0 place-items-center rounded-lg border border-atf-saffron/40 bg-white text-atf-saffron shadow-sm xl:size-[44px] xl:rounded-xl">
                    <MapPin className="size-4 xl:size-[22px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="text-[10px] font-extrabold text-atf-navy sm:text-[11px] xl:text-[14px]">
                      {content.venue.name},
                    </p>
                    <p className="text-[10px] font-bold text-atf-slate sm:text-[11px] xl:text-[14px]">
                      Palace Ground, Gate No. 9, {content.venue.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-white/90 p-2 shadow-sm sm:bg-transparent sm:p-0 sm:shadow-none xl:gap-3.5">
                  <span className="grid size-[32px] shrink-0 place-items-center rounded-lg border border-atf-saffron/40 bg-white text-atf-saffron shadow-sm xl:size-[44px] xl:rounded-xl">
                    <Clock className="size-4 xl:size-[22px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="text-[10px] font-extrabold text-atf-navy sm:text-[11px] xl:text-[14px]">
                      09:00 AM –
                    </p>
                    <p className="text-[10px] font-bold text-atf-slate sm:text-[11px] xl:text-[14px]">
                      06:00 PM
                    </p>
                  </div>
                </div>
              </div>

              {/* 3 Compact Hero CTA Buttons staying comfortably left of S-curve */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 xl:mt-8 xl:gap-4">
                <a
                  href={content.links.stallBooking}
                  target="_blank"
                  rel="noreferrer"
                  className="atf-shine group relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#dc4d0a] via-atf-saffron to-[#f58529] px-[18px] text-[12.5px] font-extrabold text-white shadow-[0_12px_24px_-12px_rgba(238,106,31,0.95)] transition hover:-translate-y-0.5 xl:h-[50px] xl:gap-2.5 xl:px-[26px] xl:text-base"
                >
                  <Store className="size-[15px] shrink-0 xl:size-[18px]" aria-hidden="true" />
                  Book Your Stall
                  <ArrowRight
                    className="size-[15px] transition-transform group-hover:translate-x-0.5 xl:size-[18px]"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={content.links.visitorRegistration}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#eb9e6e] bg-white/95 px-[14px] text-[12.5px] font-extrabold text-atf-navy shadow-sm transition hover:-translate-y-0.5 hover:border-atf-saffron hover:bg-[#fffaf4] xl:h-[50px] xl:gap-2.5 xl:px-[22px] xl:text-base"
                >
                  <Users className="size-[15px] shrink-0 text-atf-saffron xl:size-[18px]" aria-hidden="true" />
                  Register as Visitor
                </a>

                <a
                  href={content.links.brochure}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#eb9e6e] bg-white/95 px-[14px] text-[12.5px] font-extrabold text-atf-navy shadow-sm transition hover:-translate-y-0.5 hover:border-atf-saffron hover:bg-[#fffaf4] xl:h-[50px] xl:gap-2.5 xl:px-[22px] xl:text-base"
                >
                  <Download className="size-[15px] shrink-0 text-atf-saffron xl:size-[18px]" aria-hidden="true" />
                  Download Brochure
                </a>
              </div>
            </div>

            {/* Right Zone: Desktop Seal Badge + Mobile/Tablet Showcase Card */}
            <div className="relative flex items-start justify-end lg:h-full lg:pt-1">
              {/* Mobile/Tablet Framed Showcase (since full-bleed desktop banner hides below lg) */}
              <div className="relative w-full lg:hidden">
                <div
                  className="absolute -inset-2 rounded-[1.85rem] bg-gradient-to-tr from-atf-saffron via-atf-amber to-[#ffd594] opacity-90"
                  aria-hidden="true"
                />
                <figure className="relative overflow-hidden rounded-[1.5rem] border-4 border-white bg-atf-ivory shadow-atf">
                  <img
                    src={content.hero.showcaseImage}
                    alt={content.hero.showcaseAlt}
                    width={1280}
                    height={720}
                    decoding="async"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <figcaption className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold text-atf-navy shadow">
                      {content.organiser}
                    </span>
                    <span className="rounded-full bg-atf-navy/90 px-2.5 py-1 text-[10px] font-bold text-atf-amber">
                      {content.venue.city}
                    </span>
                  </figcaption>
                </figure>
                <div className="absolute -right-2 top-4 z-10">
                  <EditionSealBadge src={content.hero.badgeImage} alt={content.hero.badgeAlt} />
                </div>
              </div>

              {/* Desktop Seal positioned at top-right of the exhibition hall photo */}
              <div className="hidden lg:-mt-8 lg:block xl:-mt-11">
                <EditionSealBadge src={content.hero.badgeImage} alt={content.hero.badgeAlt} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Countdown & Duration Bar right beneath the full-width hero banner */}
      <div className="relative z-10 mx-auto max-w-8xl px-5 pb-8 pt-4 sm:px-8 lg:px-10 lg:pt-5">
        <CountdownTimer
          startIso={content.dates.isoStart}
          endIso={content.dates.isoEnd}
          duration={content.dates.duration}
          dateRangeShort={content.dates.short}
        />
      </div>
    </section>
  )
}
