import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clock, Download, MapPin, Store } from 'lucide-react'
import { ROUTES, TRADE_FAIR } from '@/constants'
import { BookingDialog } from '@/components/common'

const titleSponsor = TRADE_FAIR.partners.groups.find((group) => group.id === 'title')?.partners[0]

function splitTitle(name: string): [string, string] {
  const index = name.indexOf(' ')
  if (index === -1) return [name, '']
  return [name.slice(0, index), name.slice(index + 1)]
}

const [titleFirst, titleRest] = splitTitle(TRADE_FAIR.name)

const outlineButtonClass =
  'atf-rise-sm inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-atf-navy ring-1 ring-inset ring-atf-navy/20 transition-colors hover:ring-atf-navy/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2 sm:w-auto'

/**
 * Home page Agrawal Trade Fair 2.0 banner, mirroring the Trade Fair hero
 * layout. Links visitors to the dedicated Trade Fair 2.0 page.
 */
export function EventBanner() {
  const [bookingOpen, setBookingOpen] = useState(false)

  return (
    <section
      aria-label={`${TRADE_FAIR.name} — ${TRADE_FAIR.dates.display}, ${TRADE_FAIR.venue.city}`}
      className="relative overflow-hidden rounded-2xl border border-gold-500/25 bg-atf-ivory shadow-soft sm:rounded-3xl"
    >
      {/* --------------------------------------------------------------- */}
      {/* Small screens: photo header + compact content                    */}
      {/* --------------------------------------------------------------- */}
      <div className="lg:hidden">
        <div className="relative aspect-[16/10] max-h-[320px] w-full overflow-hidden bg-[#f7f2ea]">
          <img
            src={TRADE_FAIR.hero.showcaseImage}
            alt={TRADE_FAIR.hero.showcaseAlt}
            width={1152}
            height={720}
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-top"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-atf-ivory via-atf-ivory/80 to-transparent"
            aria-hidden="true"
          />
          <img
            src={TRADE_FAIR.hero.badgeImage}
            alt={TRADE_FAIR.hero.badgeAlt}
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
            className="atf-seal-float absolute right-3 top-3 size-[76px] select-none object-contain sm:size-[92px]"
          />
        </div>

        <div className="relative z-10 px-4 pb-6 pt-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            {titleSponsor ? (
              <>
                <div className="rounded-xl bg-white px-3 py-1.5 ring-1 ring-atf-navy/10">
                  {titleSponsor.logo ? (
                    <img
                      src={titleSponsor.logo}
                      alt={`${titleSponsor.name} — Title Sponsor`}
                      width={220}
                      height={108}
                      loading="lazy"
                      decoding="async"
                      className="h-9 w-auto object-contain sm:h-11"
                    />
                  ) : (
                    <span className="font-sans text-lg font-semibold text-atf-navy">
                      {titleSponsor.name}
                    </span>
                  )}
                </div>
                <span className="rounded-md bg-atf-saffron px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">
                  Presents
                </span>
              </>
            ) : null}
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-atf-saffron-dark">
              {TRADE_FAIR.edition}
            </span>
          </div>

          <h2
            aria-label={TRADE_FAIR.name}
            className="mt-3 font-sans text-[clamp(1.9rem,7vw,2.6rem)] font-semibold uppercase leading-[1.02] tracking-[-0.03em] text-atf-navy"
          >
            <span>{titleFirst}</span>
            {titleRest ? <span className="block text-atf-saffron-dark">{titleRest}</span> : null}
          </h2>

          <p className="mt-2 text-[13px] font-medium text-atf-slate sm:text-[15px]">
            {TRADE_FAIR.tagline}
          </p>

          <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-atf-slate sm:text-sm">
            “{TRADE_FAIR.quote}”
          </p>

          <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-atf-slate">
            <div className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5 shrink-0 text-atf-saffron-dark" aria-hidden="true" />
              <dt className="sr-only">Dates</dt>
              <dd className="font-medium text-atf-navy">{TRADE_FAIR.dates.display}</dd>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-atf-saffron-dark" aria-hidden="true" />
              <dt className="sr-only">Venue</dt>
              <dd className="font-medium text-atf-navy">
                {TRADE_FAIR.venue.name}, {TRADE_FAIR.venue.city}
              </dd>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 shrink-0 text-atf-saffron-dark" aria-hidden="true" />
              <dt className="sr-only">Hours</dt>
              <dd className="font-medium text-atf-navy">{TRADE_FAIR.timings}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => setBookingOpen(true)}
              className="atf-rise-sm group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-atf-saffron pl-5 pr-1.5 text-sm font-medium text-white transition-colors hover:bg-atf-saffron-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2 sm:w-auto"
            >
              <Store className="size-4 shrink-0" aria-hidden="true" />
              <span>Book your stall</span>
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-atf-saffron-dark"
                aria-hidden="true"
              >
                <ArrowRight className="size-4" />
              </span>
            </button>

            <a
              href={TRADE_FAIR.links.brochure}
              target="_blank"
              rel="noreferrer"
              className={outlineButtonClass}
            >
              <Download className="size-4 shrink-0" aria-hidden="true" />
              Download brochure
            </a>

            <Link to={ROUTES.tradeFair} className={outlineButtonClass}>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              View
            </Link>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------------- */}
      {/* Large screens: artwork banner with lockup, meta and actions      */}
      {/* --------------------------------------------------------------- */}
      <div className="relative hidden w-full overflow-hidden bg-[#f7f2ea] lg:block lg:min-h-[360px] xl:min-h-[390px] 2xl:min-h-[410px]">
        <img
          src={TRADE_FAIR.hero.image}
          alt={TRADE_FAIR.hero.imageAlt}
          width={1699}
          height={670}
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 size-full object-cover object-right-bottom"
        />

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-atf-ivory via-atf-ivory/70 via-[42%] to-transparent"
          style={{
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 98%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 98%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto flex h-full min-h-[inherit] max-w-7xl items-center px-6 py-5">
          <div className="grid w-full items-center gap-6 lg:grid-cols-[1.42fr_0.58fr] xl:grid-cols-[1.46fr_0.54fr]">
            <div className="relative z-10 lg:max-w-[720px] xl:max-w-[780px]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 xl:gap-5">
                {titleSponsor ? (
                  <div className="flex shrink-0 flex-col items-start sm:items-center">
                    <div className="rounded-xl bg-white px-3.5 py-2 xl:px-4 xl:py-2.5">
                      {titleSponsor.logo ? (
                        <img
                          src={titleSponsor.logo}
                          alt={`${titleSponsor.name} — Title Sponsor`}
                          width={220}
                          height={108}
                          loading="lazy"
                          decoding="async"
                          className="h-14 w-auto object-contain sm:h-[68px] xl:h-20"
                        />
                      ) : (
                        <span className="font-sans text-xl font-semibold text-atf-navy">
                          {titleSponsor.name}
                        </span>
                      )}
                    </div>
                    <span className="-mt-1 rounded-md bg-atf-saffron px-3 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white xl:text-[11px]">
                      Presents
                    </span>
                  </div>
                ) : null}

                <div className="hidden h-16 w-px bg-atf-navy/15 sm:block xl:h-20" aria-hidden="true" />

                <div>
                  <h2
                    aria-label={TRADE_FAIR.name}
                    className="font-sans text-[clamp(1.9rem,4.3vw,3.5rem)] font-semibold uppercase leading-[1.02] tracking-[-0.03em] text-atf-navy"
                  >
                    <span>{titleFirst}</span>
                    {titleRest ? (
                      <span className="block text-atf-saffron-dark">{titleRest}</span>
                    ) : null}
                  </h2>
                  <p className="mt-2 text-[13px] font-medium text-atf-slate sm:text-[15px] xl:text-lg">
                    {TRADE_FAIR.tagline}
                  </p>
                </div>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-atf-slate sm:text-base xl:mt-4 xl:text-[17px]">
                “{TRADE_FAIR.quote}”
              </p>

              <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6 xl:mt-5">
                <div className="flex items-start gap-2.5">
                  <CalendarDays
                    className="mt-0.5 size-4 shrink-0 text-atf-saffron-dark xl:size-[18px]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] text-atf-slate xl:text-xs">Dates</dt>
                    <dd className="mt-0.5 text-[13px] font-medium leading-snug text-atf-navy xl:text-sm">
                      {TRADE_FAIR.dates.display}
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
                      {TRADE_FAIR.venue.name}, {TRADE_FAIR.venue.city}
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
                      {TRADE_FAIR.timings}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap items-center gap-3 xl:mt-6">
                <button
                  type="button"
                  onClick={() => setBookingOpen(true)}
                  className="atf-rise-sm group inline-flex h-12 items-center gap-2.5 rounded-full bg-atf-saffron pl-5 pr-1.5 text-sm font-medium text-white transition-colors hover:bg-atf-saffron-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atf-saffron focus-visible:ring-offset-2"
                >
                  <Store className="size-4 shrink-0" aria-hidden="true" />
                  <span>Book your stall</span>
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-atf-saffron-dark"
                    aria-hidden="true"
                  >
                    <ArrowRight className="size-4" />
                  </span>
                </button>

                <a
                  href={TRADE_FAIR.links.brochure}
                  target="_blank"
                  rel="noreferrer"
                  className={outlineButtonClass}
                >
                  <Download className="size-4 shrink-0" aria-hidden="true" />
                  Download brochure
                </a>

                <Link to={ROUTES.tradeFair} className={outlineButtonClass}>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  View
                </Link>
              </div>
            </div>

            <div className="relative flex items-start justify-end lg:h-full lg:self-start">
              <img
                src={TRADE_FAIR.hero.badgeImage}
                alt={TRADE_FAIR.hero.badgeAlt}
                width={128}
                height={128}
                loading="lazy"
                decoding="async"
                className="atf-seal-float -mt-1 size-20 select-none object-contain lg:-mt-3 lg:size-[88px] xl:-mt-4 xl:size-[96px]"
              />
            </div>
          </div>
        </div>
      </div>

      <BookingDialog open={bookingOpen} onOpenChange={setBookingOpen} />
    </section>
  )
}
