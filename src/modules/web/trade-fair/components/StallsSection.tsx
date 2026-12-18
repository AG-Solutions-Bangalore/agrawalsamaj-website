import { useState } from 'react'
import { ArrowRight, Check, Crown, Handshake, Maximize2, UtensilsCrossed } from 'lucide-react'
import { cn, formatINR } from '@/lib/utils'
import type { TradeFairStall } from '@/constants'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface StallsSectionProps {
  content: TradeFairPageData
}

const STALL_THEMES: Record<
  TradeFairStall['id'],
  { header: string; icon: typeof Crown; badge: string }
> = {
  premium: {
    header: 'bg-gradient-to-r from-[#101d3f] to-[#1e3266] text-white',
    icon: Crown,
    badge: 'text-atf-amber',
  },
  b2b: {
    header: 'bg-gradient-to-r from-[#e85d12] to-[#f48224] text-white',
    icon: Handshake,
    badge: 'text-white',
  },
  food: {
    header: 'bg-gradient-to-r from-[#f09319] to-[#f5b43b] text-white',
    icon: UtensilsCrossed,
    badge: 'text-white',
  },
}

/**
 * Three stall cards (Premium, B2B, Food) with interactive Premium size selection +
 * dedicated Stall Facilities panel matching Reference Image 3 & PDF Page 16.
 */
export function StallsSection({ content }: StallsSectionProps) {
  const { stalls } = content
  const premiumStall = stalls.items.find((item) => item.id === 'premium')
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0)

  const activePremiumVariant = premiumStall?.variants?.[selectedVariantIdx]

  return (
    <section id="stalls" className="relative scroll-mt-[86px] sm:scroll-mt-[118px] overflow-hidden bg-white py-12 sm:py-16">
      {/* Soft warm corner curves matching Reference Image 3 */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 top-10 size-72 rounded-full bg-atf-saffron/[0.05] blur-3xl" />
        <div className="absolute -right-32 bottom-10 size-80 rounded-full bg-atf-amber/[0.08] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          eyebrow={stalls.eyebrow}
          title="Exhibition Stalls &"
          accentTitle="Booking"
          description={stalls.subtitle}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 md:items-stretch">
          {stalls.items.map((stall, index) => {
            const theme = STALL_THEMES[stall.id]
            const HeaderIcon = theme.icon
            const isPremium = stall.id === 'premium'
            const displayPrice =
              isPremium && activePremiumVariant ? activePremiumVariant.price : stall.price
            const displaySize =
              isPremium && activePremiumVariant ? activePremiumVariant.size : stall.size
            const showOnwards = isPremium && selectedVariantIdx === 0

            const bookingHref =
              isPremium && activePremiumVariant
                ? `${stall.whatsappUrl}${encodeURIComponent(` (Preferred size: ${activePremiumVariant.size})`)}`
                : stall.whatsappUrl

            return (
              <Reveal key={stall.id} delay={index * 80} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#eedfce] bg-white shadow-[0_18px_40px_-28px_rgba(16,29,63,0.22)] transition duration-300 hover:-translate-y-1 hover:border-atf-saffron/45 hover:shadow-atf">
                  {/* Colored Stall Card Header */}
                  <div className={cn('flex items-center justify-center gap-2.5 px-4 py-3.5', theme.header)}>
                    <HeaderIcon className={cn('size-5', theme.badge)} aria-hidden="true" />
                    <h3 className="font-sans text-lg font-extrabold tracking-tight">{stall.name}</h3>
                  </div>

                  {/* Stall Photo */}
                  <div className="relative overflow-hidden bg-atf-ivory">
                    <img
                      src={stall.image}
                      alt={stall.imageAlt}
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>

                  {/* Pricing & Details */}
                  <div className="flex flex-1 flex-col items-center p-5 text-center sm:p-6">
                    <p className="font-sans text-[1.85rem] font-black leading-none tracking-tight text-[#d94d0c]">
                      {formatINR(displayPrice)}
                    </p>
                    {showOnwards ? (
                      <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.14em] text-atf-navy">
                        {stall.priceSuffix}
                      </p>
                    ) : (
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-atf-muted">
                        + GST • 2 Days
                      </p>
                    )}

                    {/* Size Pill */}
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#eedfce] bg-[#fffaf4] px-3.5 py-1 text-xs font-bold text-atf-navy">
                      <Maximize2 className="size-3.5 text-atf-saffron" aria-hidden="true" />
                      {displaySize}
                    </span>

                    {/* Interactive Size Selector for Premium Stall (PDF Page 16) */}
                    {isPremium && stall.variants && stall.variants.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Premium stall dimensions">
                        {stall.variants.map((variant, vIdx) => {
                          const active = vIdx === selectedVariantIdx
                          return (
                            <button
                              key={variant.size}
                              type="button"
                              onClick={() => setSelectedVariantIdx(vIdx)}
                              className={cn(
                                'rounded-lg border px-2 py-1 text-[11px] font-bold transition',
                                active
                                  ? 'border-atf-navy bg-atf-navy text-white'
                                  : 'border-atf-line bg-white text-atf-slate hover:border-atf-saffron hover:text-atf-navy',
                              )}
                            >
                              {variant.size}
                            </button>
                          )
                        })}
                      </div>
                    ) : null}

                    <p className="mt-3 text-sm font-medium leading-relaxed text-atf-navy/85">
                      {stall.description}
                    </p>

                    <p className="mt-2.5 w-full rounded-xl bg-[#fffaf4] px-3 py-2 text-xs leading-relaxed text-atf-slate">
                      <strong className="font-bold text-atf-navy">Includes:</strong> {stall.inclusions}
                    </p>

                    <a
                      href={bookingHref}
                      target="_blank"
                      rel="noreferrer"
                      className="atf-shine relative mt-auto inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#ea5a13] to-[#f48224] px-5 text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(234,90,19,0.9)] transition hover:-translate-y-0.5 hover:shadow-lg"
                      style={{ marginTop: '1.25rem' }}
                    >
                      {stall.ctaLabel}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              </Reveal>
            )
          })}

        </div>

        {/* Horizontal Stall Facilities Strip below the 3 stall cards */}
        <Reveal delay={240} className="mt-5">
          <aside className="overflow-hidden rounded-3xl border border-[#eedfce] bg-white shadow-[0_18px_40px_-28px_rgba(16,29,63,0.22)]">
            <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-6">
              {/* Title Block */}
              <div className="rounded-2xl bg-gradient-to-r from-[#101d3f] to-[#1e3266] px-5 py-4 text-white lg:max-w-[210px]">
                <h3 className="font-sans text-lg font-extrabold leading-tight tracking-tight">
                  {stalls.facilitiesTitle}
                </h3>
                <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-atf-amber">
                  Included Across All Stalls
                </p>
              </div>

              {/* Facilities List — horizontal wrap */}
              <ul className="grid grid-cols-1 gap-x-5 gap-y-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:flex xl:flex-wrap xl:items-center xl:gap-x-6 xl:gap-y-2.5">
                {stalls.facilities.map((facility) => (
                  <li
                    key={facility}
                    className="flex items-center gap-2.5 text-sm font-semibold text-atf-navy"
                  >
                    <span className="glass-border grid size-6 shrink-0 place-items-center rounded-full bg-atf-saffron text-white">
                      <Check className="size-3.5 stroke-[3]" aria-hidden="true" />
                    </span>
                    <span>{facility}</span>
                  </li>
                ))}
              </ul>

              {/* Access Info + Note */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch lg:flex-col lg:items-end lg:border-l lg:border-[#eedfce] lg:pl-6">
                <div className="flex-1 rounded-2xl border border-[#eedfce] bg-[#fffcf8] px-3.5 py-2.5 text-center lg:text-right">
                  <p className="text-xs font-bold text-atf-navy">2 Days Full Exhibition Access</p>
                  <p className="mt-0.5 text-[11px] text-atf-slate">
                    {content.dates.short} • {content.timings}
                  </p>
                </div>
                <div className="flex items-center justify-center rounded-2xl border border-[#f2dfd0] bg-[#fffaf4] px-4 py-2.5 text-center lg:justify-end">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-atf-saffron-dark">
                    {stalls.note}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
