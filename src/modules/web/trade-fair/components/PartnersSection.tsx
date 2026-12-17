import type { TradeFairPartner } from '@/constants'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface PartnersSectionProps {
  content: TradeFairPageData
}

function PartnerLogo({ partner }: { partner: TradeFairPartner }) {
  if (partner.logo) {
    return (
      <img
        src={partner.logo}
        alt={`${partner.name} logo`}
        width={220}
        height={130}
        loading="lazy"
        className="mx-auto h-16 w-auto object-contain sm:h-20"
      />
    )
  }

  switch (partner.wordmark) {
    case 'pride':
      return (
        <div role="img" aria-label={partner.name} className="flex flex-col items-center">
          <span className="font-serif text-3xl font-bold leading-none text-[#8c6222]">P</span>
          <span className="mt-1 text-[11px] font-extrabold tracking-[0.14em] text-[#3a2d1b]">
            PRIDE GROUP
          </span>
        </div>
      )

    case 'yokohama':
      return (
        <div role="img" aria-label={partner.name} className="flex items-center gap-1.5">
          <svg viewBox="0 0 28 24" className="h-5 w-6 text-[#d81f2a]" fill="currentColor" aria-hidden="true">
            <path d="M2 2H9L14 10L19 2H26L16.5 15V22H11.5V15L2 2Z" />
          </svg>
          <span className="text-sm font-black italic tracking-tight text-atf-navy">
            YOKOHAMA
          </span>
        </div>
      )

    case 'godrej':
      return (
        <div role="img" aria-label={partner.name} className="flex flex-col items-center leading-none">
          <span
            className="font-serif text-2xl font-bold italic tracking-tight"
            style={{
              background: 'linear-gradient(90deg, #b81d6d 0%, #6c3082 52%, #1d8a4e 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Godrej
          </span>
          <span className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.22em] text-atf-slate">
            PROPERTIES
          </span>
        </div>
      )

    case 'kvb':
      return (
        <div
          role="img"
          aria-label={partner.name}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#56a82b] to-[#8ac43f] px-3 py-2 text-white shadow-sm"
        >
          <span className="rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-black text-[#1d6e24]">
            KVB
          </span>
          <span className="text-left text-[10px] font-extrabold leading-tight">
            Karur Vysya
            <span className="block text-[9px] font-semibold opacity-95">Bank</span>
          </span>
        </div>
      )

    case 'au':
      return (
        <div
          role="img"
          aria-label={partner.name}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5a1c5c] to-[#7d2468] px-3 py-2 text-white shadow-sm"
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#ee6a1f] text-[11px] font-black text-white">
            AU
          </span>
          <span className="text-left text-[9px] font-extrabold uppercase leading-tight tracking-wide">
            AU Small
            <span className="block font-semibold opacity-90">Finance Bank</span>
          </span>
        </div>
      )

    case 'idfc':
      return (
        <div
          role="img"
          aria-label={partner.name}
          className="inline-flex items-center gap-2 rounded-xl bg-[#9b1b26] px-3 py-2 text-white shadow-sm"
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-white/15 text-[10px] font-black">
            IDFC
          </span>
          <span className="text-left text-[10px] font-extrabold leading-tight">
            IDFC FIRST
            <span className="block text-[9px] font-semibold opacity-90">Bank</span>
          </span>
        </div>
      )

    default:
      return (
        <span className="font-sans text-sm font-extrabold uppercase tracking-wider text-atf-navy">
          {partner.name}
        </span>
      )
  }
}

/**
 * Confirmed Title Sponsor, Co-Partners & Banking Partners unified showcase card
 * matching Reference Image 3.
 */
export function PartnersSection({ content }: PartnersSectionProps) {
  const { partners } = content

  return (
    <section id="partners" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-8xl px-5 sm:px-8 lg:px-10">
        <SectionIntro
          eyebrow={partners.eyebrow}
          title="Our Sponsors &"
          accentTitle="Partners"
          description={partners.subtitle}
        />

        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-[#eedfce] bg-white p-5 shadow-[0_18px_45px_-28px_rgba(16,29,63,0.18)] sm:p-7">
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[0.88fr_1.48fr_1.64fr] lg:gap-0 lg:divide-x lg:divide-[#efe3d6]">
              {partners.groups.map((group) => (
                <div
                  key={group.id}
                  className="flex flex-col items-center justify-start px-2 text-center lg:px-5"
                >
                  <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#ea5a13] to-[#f48224] px-4 py-1 text-xs font-extrabold tracking-wide text-white shadow-sm">
                    {group.label}
                  </span>

                  <ul
                    className={
                      group.partners.length === 1
                        ? 'mt-5 flex w-full items-center justify-center'
                        : 'mt-5 grid w-full grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-2.5'
                    }
                  >
                    {group.partners.map((partner) => (
                      <li
                        key={partner.id}
                        className="flex min-h-[82px] items-center justify-center rounded-2xl border border-[#f2e6da] bg-[#fffcf8] px-3 py-3 transition duration-300 hover:-translate-y-0.5 hover:border-atf-saffron/45 hover:bg-white hover:shadow-sm"
                      >
                        <PartnerLogo partner={partner} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
