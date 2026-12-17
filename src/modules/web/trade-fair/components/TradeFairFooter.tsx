import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, Clock, Download, Mail, MapPin, MessageCircle } from 'lucide-react'
import { useSmoothScroll } from '@/components/common'
import { ORGANIZATION, ROUTES } from '@/constants'
import type { TradeFairPageData } from '../types'

interface TradeFairFooterProps {
  content: TradeFairPageData
}

/** Dedicated Agrawal Trade Fair 2.0 footer — replaces the site layout footer on this route. */
export function TradeFairFooter({ content }: TradeFairFooterProps) {
  const { scrollTo } = useSmoothScroll()
  const sectionLinks = content.footer.links.filter((link) => link.href.startsWith('#'))
  const titleSponsor = content.partners.groups.find((group) => group.id === 'title')?.partners[0]

  function handleJump(event: MouseEvent<HTMLAnchorElement>, href: string) {
    event.preventDefault()
    scrollTo(href)
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `${window.location.pathname}${href}`)
    }
  }

  return (
    <footer className="relative overflow-hidden bg-atf-navy text-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 -top-28 size-80 rounded-full bg-atf-saffron/20 blur-3xl" />
        <div className="absolute -bottom-32 right-0 size-96 rounded-full bg-atf-amber/10 blur-3xl" />
        <svg className="absolute inset-0 size-full opacity-[0.04]">
          <defs>
            <pattern id="atf-footer-grid" width="46" height="46" patternUnits="userSpaceOnUse">
              <path d="M46 0H0V46" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#atf-footer-grid)" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-8xl px-5 pb-8 pt-12 sm:px-8 sm:pt-14 lg:px-10">
        <div className="grid gap-9 lg:grid-cols-[1.35fr_0.75fr_1fr_1fr] lg:gap-10">
          {/* Brand */}
          <div>
            <a
              href="#top"
              onClick={(event) => handleJump(event, '#top')}
              className="inline-flex flex-col items-start gap-4"
              aria-label={`${content.name} home`}
            >
              <span className="inline-flex rounded-2xl px-3.5 py-2">
                <img
                  src={ORGANIZATION.footerLogoPath}
                  alt={`${content.organiser} logo`}
                  width={376}
                  height={104}
                  loading="lazy"
                  className="h-10 w-auto object-contain sm:h-12"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                  Agrawal Trade Fair <span className="text-atf-amber">2.0</span>
                </span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-atf-amber">
                  {content.edition}
                </span>
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">{content.quote}</p>

            {titleSponsor ? (
              <div className="mt-5 inline-flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                <div className="leading-tight">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/50">Title Sponsor</p>
                  {titleSponsor.logo ? (
                    <img
                      src={titleSponsor.logo}
                      alt={`${titleSponsor.name} logo`}
                      width={112}
                      height={46}
                      loading="lazy"
                      className="mt-1.5 h-11 w-auto rounded-lg bg-white object-contain px-2 py-1"
                    />
                  ) : (
                    <p className="mt-0.5 text-sm font-bold">{titleSponsor.name}</p>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-atf-amber">Explore</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-white/70 lg:grid-cols-1">
              {sectionLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => handleJump(event, link.href)}
                    className="transition hover:text-atf-amber"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Event details */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-atf-amber">Event Details</h3>
            <ul className="mt-4 space-y-3.5 text-sm text-white/70">
              <li className="flex gap-2.5">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-atf-amber" aria-hidden="true" />
                <span>{content.dates.display}</span>
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-atf-amber" aria-hidden="true" />
                <span>{content.timings}</span>
              </li>
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-atf-amber" aria-hidden="true" />
                <span>{content.venue.full}</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-atf-amber">Get in Touch</h3>
            <ul className="mt-4 space-y-3.5 text-sm text-white/70">
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-atf-amber" aria-hidden="true" />
                <a href={`mailto:${content.committee.email}`} className="break-all transition hover:text-atf-amber">
                  {content.committee.email}
                </a>
              </li>
            </ul>
            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={content.links.stallBooking}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-atf-saffron px-4 text-xs font-bold text-white transition hover:bg-atf-saffron-dark"
              >
                Book a Stall
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
              <a
                href={content.links.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-xs font-bold text-white transition hover:bg-white/10"
              >
                <MessageCircle className="size-3.5" aria-hidden="true" />
                WhatsApp Enquiry
              </a>
              <a
                href={content.links.brochure}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-xs font-bold text-white transition hover:bg-white/10"
              >
                <Download className="size-3.5" aria-hidden="true" />
                Download Brochure
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>{content.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>{content.organiser}</span>
            <Link to={ROUTES.home} className="font-semibold text-white/70 transition hover:text-atf-amber">
              Agrawal Samaj Website →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
