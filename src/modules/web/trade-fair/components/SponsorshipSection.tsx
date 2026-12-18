import { useState } from 'react'
import { ArrowUpRight, BadgeCheck, Check, MessageCircle, Phone } from 'lucide-react'
import { Modal } from '@/components/ui'
import { formatINR } from '@/lib/utils'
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
      className={flip ? 'h-16 w-7 -scale-x-100 text-[#c98f33]' : 'h-16 w-7 text-[#c98f33]'}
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

/**
 * Sponsorship showcase featuring Confirmed Title Sponsor SATTVA + 4 sponsorship tier cards
 * with interactive benefits popup modal, matching Reference Image 3 & PDF Pages 17, 21, 22.
 */
export function SponsorshipSection({ content }: SponsorshipSectionProps) {
  const { sponsorship, partners, committee } = content
  const [activeTier, setActiveTier] = useState<TradeFairSponsorTier | null>(null)

  const titleTier = sponsorship.tiers.find((tier) => tier.id === 'title')
  const otherTiers = sponsorship.tiers.filter((tier) => tier.id !== 'title')
  const titleSponsor = partners.groups.find((group) => group.id === 'title')?.partners[0]

  const modalDescription = activeTier
    ? [activeTier.price ? `${formatINR(activeTier.price)} + GST` : '', activeTier.slots]
        .filter(Boolean)
        .join(' • ')
    : undefined

  return (
    <section id="sponsorship" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          eyebrow={sponsorship.eyebrow}
          title="Sponsorship"
          accentTitle="Opportunities"
          description={sponsorship.subtitle}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[1.38fr_1fr_1fr_1fr_1fr] xl:items-stretch">
          {/* Featured Title Sponsor Card (SATTVA Confirmed) */}
          {titleTier ? (
            <Reveal className="h-full sm:col-span-2 lg:col-span-4 xl:col-span-1">
              <article className="relative flex h-full flex-col items-center justify-between overflow-hidden rounded-3xl border-2 border-[#e3b155] bg-gradient-to-b from-[#fffdf7] via-white to-[#fff7e6] px-5 pb-5 pt-4 text-center shadow-[0_22px_50px_-28px_rgba(201,143,51,0.65)] transition duration-300 hover:-translate-y-1 sm:flex-row sm:gap-6 sm:px-7 sm:text-left xl:flex-col xl:gap-0 xl:px-5 xl:text-center">
                {/* Top Ribbon Banner */}
                <div className="inline-flex items-center rounded-lg bg-gradient-to-r from-[#d94d0c] via-[#ee6a1f] to-[#d94d0c] px-5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-sm">
                  {titleTier.name}
                </div>

                {/* SATTVA Logo flanked by golden laurels */}
                <div className="my-4 flex items-center justify-center gap-2">
                  <LaurelWreath />
                  <div className="rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-[#f2dfd0]">
                    {titleSponsor?.logo ? (
                      <img
                        src={titleSponsor.logo}
                        alt={`${titleSponsor.name} — Confirmed Title Sponsor`}
                        width={240}
                        height={140}
                        loading="lazy"
                        className="h-24 w-auto object-contain"
                      />
                    ) : (
                      <span className="font-sans text-2xl font-extrabold text-atf-navy">
                        {titleSponsor?.name ?? 'SATTVA'}
                      </span>
                    )}
                  </div>
                  <LaurelWreath flip />
                </div>

                <div className="flex flex-col items-center gap-2.5">
                  {titleTier.confirmed ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ea5a13] to-[#f48224] px-4 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white shadow-sm">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Confirmed
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => setActiveTier(titleTier)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-atf-navy underline decoration-atf-saffron/60 underline-offset-4 transition hover:text-atf-saffron"
                  >
                    View Title Sponsor Benefits
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </Reveal>
          ) : null}

          {/* 4 Sponsor Tier Cards */}
          {otherTiers.map((tier, index) => (
            <Reveal key={tier.id} delay={(index + 1) * 70} className="h-full">
              <article className="group flex h-full flex-col items-center justify-between rounded-3xl border border-[#eedfce] bg-gradient-to-b from-white to-[#fffaf4] p-5 text-center shadow-[0_14px_30px_-24px_rgba(16,29,63,0.2)] transition duration-300 hover:-translate-y-1 hover:border-atf-saffron/55 hover:shadow-atf-soft">
                <div className="flex flex-col items-center">
                  <span className="glass-border grid size-12 place-items-center rounded-full bg-[#fff4e8] text-atf-saffron transition duration-300 group-hover:bg-atf-saffron group-hover:text-white">
                    <TradeFairIcon name={tier.icon} className="size-5" />
                  </span>

                  <h3 className="mt-3.5 font-sans text-base font-extrabold leading-snug text-atf-navy sm:text-lg">
                    {tier.name}
                  </h3>

                  {tier.price ? (
                    <p className="mt-2 font-sans text-2xl font-black leading-none tracking-tight text-[#d94d0c]">
                      {formatINR(tier.price)}
                    </p>
                  ) : null}

                  <p className="mt-2 text-xs font-bold text-atf-slate">{tier.slots}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTier(tier)}
                  className="mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[#e9d5c3] bg-white px-4 text-xs font-bold text-atf-navy transition hover:border-atf-saffron hover:bg-atf-saffron hover:text-white"
                >
                  View Benefits
                </button>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-5 text-center text-xs font-bold uppercase tracking-[0.16em] text-atf-muted">
          {sponsorship.note}
        </p>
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
          <div>
            {activeTier.confirmed && activeTier.id === 'title' && titleSponsor ? (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3b155] bg-[#fffaf0] px-4 py-3">
                <div className="flex items-center gap-3">
                  {titleSponsor.logo ? (
                    <img
                      src={titleSponsor.logo}
                      alt={titleSponsor.name}
                      width={200}
                      height={110}
                      className="h-12 w-auto rounded-lg object-contain"
                    />
                  ) : null}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-atf-saffron-dark">
                      Confirmed Title Sponsor
                    </p>
                    <p className="text-sm font-extrabold text-atf-navy">{titleSponsor.name}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-atf-saffron px-3 py-1 text-[11px] font-bold text-white">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Confirmed
                </span>
              </div>
            ) : null}

            {activeTier.benefits.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {activeTier.benefits.map((benefit) => (
                  <li
                    key={benefit.title}
                    className="flex gap-3 rounded-2xl border border-[#eedfce] bg-[#fffaf4] p-3.5"
                  >
                    <span className="glass-border mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-atf-saffron text-white">
                      <Check className="size-3.5 stroke-[3]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-atf-navy">{benefit.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-atf-slate">
                        {benefit.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#eedfce] bg-[#fffaf4] p-4">
                  <p className="text-sm font-bold text-atf-navy">
                    {activeTier.name} Package Overview
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-atf-slate">
                    {activeTier.benefitsNote}
                  </p>
                </div>

                <div className="rounded-2xl border border-atf-line bg-white p-4">
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-atf-saffron-dark">
                    Official Publicity Channels Reaching 20,000+ Visitors
                  </p>
                  <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {[
                      'Print media & newspaper promotions across Karnataka',
                      'FM radio campaigns in Bengaluru & major cities',
                      '200+ WhatsApp business & community outreach groups',
                      'Instagram, Facebook, YouTube & influencer visibility',
                      'Special Event Souvenir / Magazine branding',
                      'Direct B2B networking at Princess Shrine, Palace Ground',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2 text-xs text-atf-navy">
                        <span className="glass-border mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-atf-saffron/15 text-atf-saffron">
                          <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 border-t border-atf-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-atf-muted">{sponsorship.note}</p>
                {committee.convenors[0] ? (
                  <a
                    href={committee.convenors[0].phoneHref}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-atf-navy hover:text-atf-saffron"
                  >
                    <Phone className="size-3.5 text-atf-saffron" aria-hidden="true" />
                    Convenor: {committee.convenors[0].name} ({committee.convenors[0].phone})
                  </a>
                ) : null}
              </div>
              <a
                href={activeTier.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-atf-saffron px-5 text-sm font-bold text-white shadow-sm transition hover:bg-atf-saffron-dark"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Enquire About {activeTier.name}
              </a>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}
