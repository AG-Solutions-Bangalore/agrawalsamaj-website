import { useLayoutEffect, useRef, useState } from 'react'
import { animate, stagger } from 'animejs'
import { ArrowUpRight, BadgeCheck, Check, MessageCircle, Phone } from 'lucide-react'
import { Modal } from '@/components/ui'
import { formatINR } from '@/lib/utils'
import { prefersReducedMotion } from '../lib/motion'
import type { TradeFairSponsorTier } from '@/constants'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'
import { TradeFairIcon } from './icon-map'

interface SponsorshipSectionProps {
  content: TradeFairPageData
}

function LaurelWreath({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 36 80"
      className={
        flip
          ? 'h-14 w-6 -scale-x-100 text-atf-amber'
          : 'h-14 w-6 text-atf-amber'
      }
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M22 76C12 65 8 49 10 32C11 20 16 10 23 4C20 12 18 22 18 33C18 48 21 63 26 74L22 76Z" opacity="0.35" />
      <ellipse cx="14" cy="64" rx="5.5" ry="2.8" transform="rotate(-35 14 64)" />
      <ellipse cx="10" cy="53" rx="5.5" ry="2.8" transform="rotate(-22 10 53)" />
      <ellipse cx="8" cy="41" rx="5.5" ry="2.8" transform="rotate(-10 8 41)" />
      <ellipse cx="9" cy="29" rx="5.2" ry="2.7" transform="rotate(8 9 29)" />
      <ellipse cx="13" cy="18" rx="4.8" ry="2.5" transform="rotate(24 13 18)" />
      <ellipse cx="19" cy="9" rx="4.2" ry="2.2" transform="rotate(42 19 9)" />
    </svg>
  )
}

/** Confirmed Title Sponsor plus four sponsorship tier cards with a benefits popup. */
export function SponsorshipSection({ content }: SponsorshipSectionProps) {
  const { sponsorship, partners, committee } = content
  const [activeTier, setActiveTier] = useState<TradeFairSponsorTier | null>(null)
  const modalBodyRef = useRef<HTMLDivElement>(null)

  // Cascade the benefits inside the popup each time a tier is opened.
  useLayoutEffect(() => {
    const node = modalBodyRef.current
    if (!node || !activeTier || prefersReducedMotion()) return
    const items = Array.from(node.querySelectorAll<HTMLElement>('[data-atf-benefit]'))
    if (items.length === 0) return

    const animation = animate(items, {
      opacity: [0, 1],
      y: [12, 0],
      scale: [0.985, 1],
      duration: 420,
      delay: stagger(45, { start: 30 }),
      ease: 'outQuart',
    })
    return () => {
      animation.revert()
    }
  }, [activeTier])

  const titleTier = sponsorship.tiers.find((tier) => tier.id === 'title')
  const otherTiers = sponsorship.tiers.filter((tier) => tier.id !== 'title')
  const titleSponsor = partners.groups.find((group) => group.id === 'title')?.partners[0]

  const modalDescription = activeTier
    ? [activeTier.price ? `${formatINR(activeTier.price)} + GST` : '', activeTier.slots]
        .filter(Boolean)
        .join(' • ')
    : undefined

  return (
    <section
      id="sponsorship"
      className="scroll-mt-[86px] bg-white py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Sponsorship"
          accentTitle="opportunities"
          description={sponsorship.subtitle}
        />

        <Reveal stagger="[data-atf-sponsor]">
          <div className="atf-tilt-scene grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[1.35fr_1fr_1fr_1fr_1fr] xl:items-stretch">
            {/* Featured Title Sponsor Card */}
            {titleTier ? (
              <div
                data-atf-tilt
                className="h-full sm:col-span-2 lg:col-span-4 xl:col-span-1"
              >
                <article
                  data-atf-sponsor
                  className="atf-lift flex h-full flex-col items-center justify-between gap-6 rounded-3xl bg-atf-navy p-6 text-center text-white sm:flex-row sm:px-8 sm:py-7 sm:text-left xl:flex-col xl:gap-0 xl:px-5 xl:py-6 xl:text-center"
                >
                <div>
                  <p className="text-xs text-white/55">Title sponsor</p>
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <LaurelWreath />
                    <div className="rounded-2xl bg-white p-2.5">
                      {titleSponsor?.logo ? (
                        <img
                          src={titleSponsor.logo}
                          alt={`${titleSponsor.name} — Confirmed Title Sponsor`}
                          width={240}
                          height={140}
                          loading="lazy"
                          className="h-20 w-auto object-contain"
                        />
                      ) : (
                        <span className="font-sans text-2xl font-medium text-atf-navy">
                          {titleSponsor?.name ?? ''}
                        </span>
                      )}
                    </div>
                    <LaurelWreath flip />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3">
                  {titleTier.confirmed ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-atf-amber">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Confirmed
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => setActiveTier(titleTier)}
                    data-atf-press
                    className="atf-rise-sm inline-flex items-center gap-1.5 text-xs font-medium text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                  >
                    View title sponsor benefits
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                </article>
              </div>
            ) : null}

            {/* 4 Sponsor Tier Cards */}
            {otherTiers.map((tier) => (
              <div key={tier.id} data-atf-tilt className="h-full">
                <article
                  data-atf-sponsor
                  className="atf-lift group flex h-full flex-col rounded-3xl bg-[#f4efe7] p-6"
                >
                <div className="flex items-center gap-2.5">
                  <TradeFairIcon
                    name={tier.icon}
                    className="atf-pop size-4 shrink-0 text-atf-saffron-dark"
                  />
                  <h3 className="font-sans text-lg font-medium leading-snug tracking-[-0.015em] text-atf-navy">
                    {tier.name}
                  </h3>
                </div>

                {tier.price ? (
                  <p className="mt-5 font-sans text-[1.75rem] font-medium leading-none tracking-[-0.03em] text-atf-navy tabular-nums">
                    {formatINR(tier.price)}
                  </p>
                ) : null}

                <p className="mt-2.5 text-xs text-atf-slate">{tier.slots}</p>

                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => setActiveTier(tier)}
                    data-atf-press
                    className="group/btn inline-flex h-10 w-full items-center justify-between rounded-full bg-white pl-4 pr-1.5 text-xs font-medium text-atf-navy transition-colors hover:bg-atf-navy hover:text-white"
                  >
                    View benefits
                    <span
                      className="atf-nudge grid size-7 place-items-center rounded-full bg-atf-navy text-white"
                      aria-hidden="true"
                    >
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </button>
                </div>
                </article>
              </div>
            ))}
          </div>
        </Reveal>

        <p className="mt-6 text-xs text-atf-muted">{sponsorship.note}</p>
      </div>

      {/* Sponsorship Benefits Popup Modal */}
      <Modal
        open={Boolean(activeTier)}
        onClose={() => setActiveTier(null)}
        title={activeTier ? `${activeTier.name} — Benefits & Details` : ''}
        description={modalDescription}
        size="lg"
      >
        {activeTier ? (
          <div ref={modalBodyRef}>
            {activeTier.confirmed && activeTier.id === 'title' && titleSponsor ? (
              <div
                data-atf-benefit
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-atf-navy px-4 py-3 text-white"
              >
                <div className="flex items-center gap-3">
                  {titleSponsor.logo ? (
                    <img
                      src={titleSponsor.logo}
                      alt={titleSponsor.name}
                      width={200}
                      height={110}
                      className="h-12 w-auto rounded-lg bg-white object-contain p-1"
                    />
                  ) : null}
                  <div>
                    <p className="text-xs text-white/55">Confirmed title sponsor</p>
                    <p className="font-sans text-base font-medium">{titleSponsor.name}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-atf-amber">
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  Confirmed
                </span>
              </div>
            ) : null}

            {activeTier.benefits.length > 0 ? (
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {activeTier.benefits.map((benefit) => (
                  <li
                    key={benefit.title}
                    data-atf-benefit
                    className="flex gap-3 rounded-2xl bg-[#f4efe7] p-4"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-atf-saffron-dark"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-medium text-atf-navy">{benefit.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-atf-slate">
                        {benefit.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-4">
                <div data-atf-benefit className="rounded-2xl bg-[#f4efe7] p-4">
                  <p className="text-sm font-medium text-atf-navy">
                    {activeTier.name} package overview
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-atf-slate">
                    {activeTier.benefitsNote}
                  </p>
                </div>

                <div data-atf-benefit className="rounded-2xl bg-[#f4efe7] p-4">
                  <p className="text-sm font-medium text-atf-navy">
                    Official publicity channels reaching 20,000+ visitors
                  </p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {[
                      'Print media & newspaper promotions across Karnataka',
                      'FM radio campaigns in Bengaluru & major cities',
                      '200+ WhatsApp business & community outreach groups',
                      'Instagram, Facebook, YouTube & influencer visibility',
                      'Special Event Souvenir / Magazine branding',
                      'Direct B2B networking at Princess Shrine, Palace Ground',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2 text-xs text-atf-navy">
                        <Check
                          className="mt-0.5 size-3.5 shrink-0 text-atf-saffron-dark"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div
              data-atf-benefit
              className="mt-5 flex flex-col gap-3 border-t border-atf-navy/10 pt-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <p className="text-xs text-atf-muted">{sponsorship.note}</p>
                {committee.convenors[0] ? (
                  <a
                    href={committee.convenors[0].phoneHref}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-atf-navy hover:text-atf-saffron-dark"
                  >
                    <Phone className="size-3.5 text-atf-saffron-dark" aria-hidden="true" />
                    Convenor: {committee.convenors[0].name} ({committee.convenors[0].phone})
                  </a>
                ) : null}
              </div>
              <a
                href={activeTier.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                data-atf-magnetic
                className="atf-rise-sm inline-flex h-11 items-center justify-center gap-2 rounded-full bg-atf-saffron px-5 text-sm font-medium text-white transition-colors hover:bg-atf-saffron-dark"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Enquire about {activeTier.name}
              </a>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}
