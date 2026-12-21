import type { TradeFairPartner } from '@/constants'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface PartnersSectionProps {
  content: TradeFairPageData
}

/**
 * Partner marks come from different brand systems, so each has its own aspect
 * ratio and built-in whitespace. These optical heights balance their visual
 * weight on the marquee while intrinsic sizes reserve layout before load.
 */
const PARTNER_LOGO_META: Record<string, { size: string; width: number; height: number }> = {
  sattva: { size: 'h-20 sm:h-24', width: 740, height: 495 },
  'pride-group': { size: 'h-14 sm:h-16', width: 154, height: 154 },
  yokohama: { size: 'h-7 sm:h-8', width: 205, height: 39 },
  'godrej-properties': { size: 'h-8 sm:h-10', width: 213, height: 44 },
  'karur-vysya-bank': { size: 'h-10 sm:h-11', width: 224, height: 69 },
  'au-small-finance-bank': { size: 'h-10 sm:h-11', width: 146, height: 64 },
  // The IDFC FIRST SVG carries wide internal padding, so its box is taller
  // than the visible mark to match the other logos optically.
  'idfc-first-bank': { size: 'h-20 sm:h-24', width: 212, height: 150 },
}
const DEFAULT_LOGO_META = { size: 'h-10 sm:h-12', width: 200, height: 100 }

function PartnerLogo({ partner }: { partner: TradeFairPartner }) {
  if (partner.logo) {
    const meta = PARTNER_LOGO_META[partner.id] ?? DEFAULT_LOGO_META
    return (
      <img
        src={partner.logo}
        alt={`${partner.name} logo`}
        width={meta.width}
        height={meta.height}
        loading="lazy"
        decoding="async"
        className={`w-auto max-w-full object-contain ${meta.size}`}
      />
    )
  }

  switch (partner.wordmark) {
    case 'pride':
      return (
        <div role="img" aria-label={partner.name} className="flex flex-col items-center">
          <span className="font-serif text-3xl font-bold leading-none text-[#8c6222]">P</span>
          <span className="mt-1 text-[11px] font-bold tracking-[0.14em] text-[#3a2d1b]">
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
          <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-atf-slate">
            PROPERTIES
          </span>
        </div>
      )

    case 'kvb':
      return (
        <div
          role="img"
          aria-label={partner.name}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#56a82b] to-[#8ac43f] px-3 py-2 text-white"
        >
          <span className="rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-black text-[#1d6e24]">
            KVB
          </span>
          <span className="text-left text-[10px] font-bold leading-tight">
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
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5a1c5c] to-[#7d2468] px-3 py-2 text-white"
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#ee6a1f] text-[11px] font-black text-white">
            AU
          </span>
          <span className="text-left text-[9px] font-bold uppercase leading-tight tracking-wide">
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
          className="inline-flex items-center gap-2 rounded-xl bg-[#9b1b26] px-3 py-2 text-white"
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-white/15 text-[10px] font-black">
            IDFC
          </span>
          <span className="text-left text-[10px] font-bold leading-tight">
            IDFC FIRST
            <span className="block text-[9px] font-semibold opacity-90">Bank</span>
          </span>
        </div>
      )

    default:
      return (
        <span className="font-sans text-sm font-bold uppercase tracking-wider text-atf-navy">
          {partner.name}
        </span>
      )
  }
}

/**
 * Marquee pacing per group. Each half of the track repeats the group enough
 * times to stay wider than the panel, so the -50% loop is seamless.
 */
const MARQUEE_CONFIG: Record<string, { repeat: number; duration: string }> = {
  title: { repeat: 12, duration: '38s' },
  'co-partner': { repeat: 6, duration: '46s' },
  banking: { repeat: 6, duration: '42s' },
}
const DEFAULT_MARQUEE = { repeat: 5, duration: '42s' }

function GroupLabel({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#f4efe7] px-3 py-1 text-[11px] font-medium text-atf-slate">
      {children}
    </span>
  )
}

function MarqueeRow({
  label,
  partners,
  repeat,
  duration,
  reverse,
}: {
  label: string
  partners: TradeFairPartner[]
  repeat: number
  duration: string
  reverse: boolean
}) {
  const sequence = Array.from({ length: repeat }, () => partners).flat()

  return (
    <div data-atf-partner-row className="flex flex-col items-center">
      <GroupLabel>{label}</GroupLabel>

      <div className="atf-marquee atf-no-scrollbar mt-3 flex h-24 w-full items-center sm:h-28">
        <div
          className={`atf-marquee-track${reverse ? ' atf-marquee-track-reverse' : ''}`}
          style={{ animationDuration: duration }}
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className="flex shrink-0 items-center"
            >
              {sequence.map((partner, index) => {
                const accessible = copy === 0 && index < partners.length
                return (
                  <li
                    key={`${partner.id}-${index}`}
                    className="relative flex shrink-0 items-center justify-center px-7 after:absolute after:left-full after:top-1/2 after:size-1 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:bg-atf-navy/15 after:content-[''] sm:px-10"
                  >
                    {accessible ? (
                      <PartnerLogo partner={partner} />
                    ) : (
                      <span aria-hidden="true" className="flex items-center">
                        <PartnerLogo partner={partner} />
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Sponsors and partners in three marquee rows scrolling in alternating directions. */
export function PartnersSection({ content }: PartnersSectionProps) {
  const { partners } = content

  return (
    <section
      id="partners"
      className="scroll-mt-[86px] bg-atf-ivory py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Our sponsors &"
          accentTitle="partners"
          description={partners.subtitle}
        />
      </div>

      <Reveal stagger="[data-atf-partner-row]">
        <div className="w-full overflow-hidden bg-atf-ivory py-7 sm:py-10">
          <div className="flex flex-col gap-7 sm:gap-9">
            {partners.groups.map((group, index) => {
              const config = MARQUEE_CONFIG[group.id] ?? DEFAULT_MARQUEE
              return (
                <MarqueeRow
                  key={group.id}
                  label={group.label}
                  partners={group.partners}
                  repeat={config.repeat}
                  duration={config.duration}
                  reverse={index % 2 === 1}
                />
              )
            })}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
