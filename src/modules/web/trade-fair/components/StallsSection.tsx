import { useLayoutEffect, useRef, useState } from 'react'
import { animate, stagger } from 'animejs'
import { Check, Crown, Handshake, Maximize2, UtensilsCrossed } from 'lucide-react'
import { BookingDialog } from '@/components/common'
import { cn, formatINR } from '@/lib/utils'
import { prefersReducedMotion } from '../lib/motion'
import type { TradeFairStall } from '@/constants'
import type { TradeFairPageData } from '../types'
import { ActionPill } from './ActionPill'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface StallsSectionProps {
  content: TradeFairPageData
}

const STALL_ICONS: Record<TradeFairStall['id'], typeof Crown> = {
  premium: Crown,
  b2b: Handshake,
  food: UtensilsCrossed,
}

/** Three stall cards with interactive Premium sizing, plus a full-width facilities strip below. */
export function StallsSection({ content }: StallsSectionProps) {
  const { stalls } = content
  const premiumStall = stalls.items.find((item) => item.id === 'premium')
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingSelection, setBookingSelection] = useState({
    name: '',
    size: '',
    amount: '',
  })
  const priceRef = useRef<HTMLParagraphElement>(null)
  const sizeRef = useRef<HTMLParagraphElement>(null)
  const previousVariantRef = useRef(selectedVariantIdx)

  const activePremiumVariant = premiumStall?.variants?.[selectedVariantIdx]

  // Stagger the premium price and size whenever the chosen variant changes.
  useLayoutEffect(() => {
    if (previousVariantRef.current === selectedVariantIdx) return
    previousVariantRef.current = selectedVariantIdx
    if (prefersReducedMotion()) return

    const targets = [priceRef.current, sizeRef.current].filter(
      (node): node is HTMLParagraphElement => Boolean(node),
    )
    if (targets.length === 0) return

    const animation = animate(targets, {
      opacity: [0.2, 1],
      y: [7, 0],
      duration: 380,
      delay: stagger(45),
      ease: 'outQuart',
    })
    return () => {
      animation.revert()
    }
  }, [selectedVariantIdx])

  return (
    <section
      id="stalls"
      className="scroll-mt-[86px] bg-atf-ivory py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Exhibition stalls &"
          accentTitle="booking"
          description={stalls.subtitle}
        />

        <Reveal stagger="[data-atf-stall]">
          <div className="atf-tilt-scene grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:items-stretch">
            {stalls.items.map((stall) => {
              const HeaderIcon = STALL_ICONS[stall.id]
              const isPremium = stall.id === 'premium'
              const displayPrice =
                isPremium && activePremiumVariant ? activePremiumVariant.price : stall.price
              const displaySize =
                isPremium && activePremiumVariant ? activePremiumVariant.size : stall.size
              const showOnwards = isPremium && selectedVariantIdx === 0

              return (
                <div key={stall.id} data-atf-tilt className="h-full">
                  <article
                    data-atf-stall
                    className="atf-lift group flex h-full flex-col rounded-3xl bg-white p-2.5"
                  >
                  <div className="overflow-hidden rounded-2xl bg-atf-ivory">
                    <img
                      src={stall.image}
                      alt={stall.imageAlt}
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                      className="atf-zoom aspect-[16/10] w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col px-3 pb-3 pt-5 sm:px-4">
                    <div className="flex items-center gap-2">
                      <HeaderIcon
                        className="atf-pop size-4 shrink-0 text-atf-saffron-dark"
                        aria-hidden="true"
                      />
                      <h3 className="font-sans text-xl font-medium tracking-[-0.02em] text-atf-navy">
                        {stall.name}
                      </h3>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <p
                        ref={isPremium ? priceRef : undefined}
                        className="font-sans text-[1.75rem] font-medium leading-none tracking-[-0.03em] text-atf-navy tabular-nums"
                      >
                        {formatINR(displayPrice)}
                      </p>
                      {showOnwards ? (
                        <span className="text-xs text-atf-slate">{stall.priceSuffix}</span>
                      ) : (
                        <span className="text-xs text-atf-muted">+ GST • 2 days</span>
                      )}
                    </div>

                    <p
                      ref={isPremium ? sizeRef : undefined}
                      className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-atf-navy"
                    >
                      <Maximize2 className="size-3.5 shrink-0 text-atf-saffron-dark" aria-hidden="true" />
                      {displaySize}
                    </p>

                    {isPremium && stall.variants && stall.variants.length > 0 ? (
                      <div
                        className="mt-3 flex flex-wrap items-center gap-1.5"
                        role="group"
                        aria-label="Premium stall dimensions"
                      >
                        {stall.variants.map((variant, vIdx) => {
                          const active = vIdx === selectedVariantIdx
                          return (
                            <button
                              key={variant.size}
                              type="button"
                              onClick={() => setSelectedVariantIdx(vIdx)}
                              data-atf-press
                              className={cn(
                                'rounded-full px-3 py-1 text-[11px] font-medium transition-colors',
                                active
                                  ? 'bg-atf-navy text-white'
                                  : 'bg-atf-ivory text-atf-slate hover:bg-[#eee6da] hover:text-atf-navy',
                              )}
                            >
                              {variant.size}
                            </button>
                          )
                        })}
                      </div>
                    ) : null}

                    <p className="mt-3 text-sm leading-relaxed text-atf-slate">{stall.description}</p>

                    <p className="mt-3 text-xs leading-relaxed text-atf-slate">
                      <strong className="font-medium text-atf-navy">Includes:</strong>{' '}
                      {stall.inclusions}
                    </p>

                    <div className="mt-auto pt-5">
                      <ActionPill
                        label={stall.ctaLabel}
                        variant="glass"
                        className="w-full justify-between"
                        onClick={() => {
                          setBookingSelection({
                            name: stall.name,
                            size: displaySize,
                            amount: String(displayPrice),
                          })
                          setBookingOpen(true)
                        }}
                      />
                    </div>
                  </div>
                  </article>
                </div>
              )
            })}
          </div>
        </Reveal>

        {/* Horizontal Stall Facilities Strip below the 3 stall cards */}
        <Reveal delay={180} className="mt-4" stagger="[data-atf-facility]">
          <aside className="rounded-3xl bg-white p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[200px_1fr_auto] lg:items-start ">
              <div>
                <h3 className="font-sans text-xl font-medium tracking-[-0.02em] text-atf-navy">
                  {stalls.facilitiesTitle}
                </h3>
                <p className="mt-1.5 text-[13px] text-atf-slate">Included across all stalls</p>
              </div>

              <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {stalls.facilities.map((facility) => (
                  <li
                    key={facility}
                    data-atf-facility
                    className="flex items-center gap-2.5 text-sm text-atf-navy"
                  >
                    <Check
                      className="size-3.5 shrink-0 text-atf-saffron-dark"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span className="text-nowrap">{facility}</span>
                  </li>
                ))}
              </ul>

              <div className="text-sm lg:border-l lg:border-atf-navy/10 lg:pl-8 lg:text-right">
                <p className="font-medium text-atf-navy">2 days full exhibition access</p>
                <p className="mt-1 text-xs text-atf-slate">
                  {content.dates.short} • {content.timings}
                </p>
                <p className="mt-2 text-xs text-atf-muted">{stalls.note}</p>
              </div>
            </div>
          </aside>
        </Reveal>
      </div>

      <BookingDialog
        open={bookingOpen}
        onOpenChange={setBookingOpen}
        initialStall={bookingSelection.name}
        initialStallSize={bookingSelection.size}
        initialAmount={bookingSelection.amount}
      />
    </section>
  )
}
