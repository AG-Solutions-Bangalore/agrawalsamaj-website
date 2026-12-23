import { ArrowRight, CalendarDays, Clock, MapPin } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface VenueSectionProps {
  content: TradeFairPageData
}

/** Venue photo, three key details and an embedded map in a three-column layout. */
export function VenueSection({ content }: VenueSectionProps) {
  const { venueSection } = content

  const googleMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(content.venue.full)}&t=&z=15&ie=UTF8&iwloc=&output=embed`

  const rows = [
    {
      label: venueSection.datesLabel,
      value: venueSection.datesValue,
      icon: CalendarDays,
    },
    {
      label: venueSection.timingsLabel,
      value: venueSection.timingsValue,
      icon: Clock,
    },
    {
      label: venueSection.venueLabel,
      value: venueSection.venueValue,
      icon: MapPin,
    },
  ]

  return (
    <section
      id="venue"
      className="scroll-mt-[86px] bg-white py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Event venue &"
          accentTitle="timings"
          description={venueSection.subtitle}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.12fr_1fr_1.08fr] lg:items-stretch">
          {/* Left: Venue Photo */}
          <Reveal className="h-full">
            <figure className="group relative h-full min-h-[250px] overflow-hidden rounded-3xl bg-atf-ivory">
              <img
                src={venueSection.image}
                alt={venueSection.imageAlt}
                width={1280}
                height={770}
                loading="lazy"
                decoding="async"
                className="atf-zoom size-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-atf-navy/65 via-transparent to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute bottom-3 left-3 right-3 rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-atf-navy backdrop-blur">
                {venueSection.mapCaption}
              </figcaption>
            </figure>
          </Reveal>

          {/* Center: 3 Detail Cards */}
          <Reveal delay={70} className="flex flex-col gap-3" stagger="[data-atf-venue-row]">
            {rows.map((row) => (
              <div
                key={row.label}
                data-atf-venue-row
                className="group flex flex-1 items-center gap-3.5 rounded-2xl bg-[#f4efe7] px-5 py-4"
              >
                <row.icon
                  className="atf-pop size-5 shrink-0 text-atf-saffron-dark"
                  aria-hidden="true"
                />
                <div className="min-w-0 translate-x-0 transition-transform duration-300 group-hover:translate-x-0.5">
                  <p className="text-xs text-atf-slate">{row.label}</p>
                  <p className="mt-0.5 text-sm font-medium leading-snug text-atf-navy">
                    {row.value}
                  </p>
                </div>
              </div>
            ))}
          </Reveal>

          {/* Right: Embedded Map + Directions Link */}
          <Reveal delay={140} className="h-full md:col-span-2 lg:col-span-1">
            <div className="flex h-full min-h-[265px] flex-col overflow-hidden rounded-3xl bg-[#f4efe7] p-2.5">
              <div className="relative min-h-[210px] flex-1 overflow-hidden rounded-2xl bg-atf-ivory">
                <iframe
                  title={`${content.venue.full} on Google Maps`}
                  src={googleMapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="size-full min-h-[210px] border-0"
                />
              </div>

              <a
                href={content.venue.mapUrl}
                target="_blank"
                rel="noreferrer"
                data-atf-magnetic
                className="atf-rise-sm mt-2.5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-atf-navy transition-colors hover:bg-atf-navy hover:text-white"
              >
                <MapPin className="size-4" aria-hidden="true" />
                {venueSection.mapButtonLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
