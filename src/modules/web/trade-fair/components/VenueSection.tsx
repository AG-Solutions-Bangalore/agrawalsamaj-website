import { ArrowRight, CalendarDays, Clock, MapPin } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface VenueSectionProps {
  content: TradeFairPageData
}

/**
 * 3-column Event Venue & Timings section (Venue photo, 3 key detail blocks, stylized map preview)
 * matching Reference Image 2.
 */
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
    <section id="venue" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionIntro
          eyebrow={venueSection.eyebrow}
          title="Event Venue &"
          accentTitle="Timings"
          description={venueSection.subtitle}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-[1.12fr_1fr_1.08fr] lg:items-stretch">
          {/* Left: Palace Ground Photo */}
          <Reveal className="h-full">
            <figure className="group relative h-full min-h-[250px] overflow-hidden rounded-3xl border border-[#eedfce] bg-atf-ivory shadow-[0_14px_34px_-22px_rgba(16,29,63,0.22)]">
              <img
                src={venueSection.image}
                alt={venueSection.imageAlt}
                width={1280}
                height={770}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-atf-navy/65 via-transparent to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute bottom-3 left-3 right-3 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-atf-navy shadow backdrop-blur">
                {venueSection.mapCaption}
              </figcaption>
            </figure>
          </Reveal>

          {/* Center: 3 Detail Cards */}
          <Reveal delay={70} className="flex flex-col justify-between gap-3">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex flex-1 items-center gap-3.5 rounded-2xl border border-[#eedfce] bg-[#fffcf8] px-4 py-3.5 shadow-sm transition hover:border-atf-saffron/45"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#ea5a13] to-[#f48224] text-white shadow-sm">
                  <row.icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 leading-snug">
                  <p className="text-[11px] font-bold text-atf-saffron-dark">{row.label}</p>
                  <p className="mt-0.5 text-sm font-extrabold text-atf-navy">{row.value}</p>
                </div>
              </div>
            ))}
          </Reveal>

          {/* Right: Real Embedded Google Map + Directions Button */}
          <Reveal delay={140} className="h-full md:col-span-2 lg:col-span-1">
            <div className="flex h-full min-h-[265px] flex-col overflow-hidden rounded-3xl border border-[#eedfce] bg-white shadow-[0_14px_34px_-22px_rgba(16,29,63,0.22)]">
              <div className="relative min-h-[210px] flex-1 bg-[#eef2ee]">
                <iframe
                  title={`${content.venue.full} on Google Maps`}
                  src={googleMapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="size-full min-h-[210px] border-0"
                />
              </div>

              <div className="border-t border-[#f2e4d6] bg-[#fffcf8] p-3">
                <a
                  href={content.venue.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#ea5a13]/45 bg-white px-4 text-xs font-extrabold text-[#d94d0c] shadow-sm transition hover:bg-atf-saffron hover:text-white"
                >
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {venueSection.mapButtonLabel}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
