import { Mail, MessageCircle, Phone } from 'lucide-react'
import { cn, getInitials } from '@/lib/utils'
import type { TradeFairPageData } from '../types'
import { ActionPill } from './ActionPill'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface CommitteeSectionProps {
  content: TradeFairPageData
}

/**
 * Event Team: five office-bearer cards across the full row (the President
 * featured in navy) with a navy enquiry strip of convenors underneath.
 */
export function CommitteeSection({ content }: CommitteeSectionProps) {
  const { committee } = content

  return (
    <section
      id="contact"
      className="scroll-mt-[86px] bg-atf-ivory py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Organizing committee &"
          accentTitle="contact"
          description={committee.subtitle}
        />

        {/* Office Bearer Cards */}
        <Reveal stagger="[data-atf-member]">
          <ul className="atf-tilt-scene grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {committee.members.map((member, index) => {
              const isLead = index === 0
              return (
                <li
                  key={member.id}
                  data-atf-member
                  className="h-full last:col-span-2 sm:last:col-span-1"
                >
                  <article
                    data-atf-tilt
                    className={cn(
                      'atf-lift group flex h-full flex-col justify-between rounded-3xl p-5 sm:p-6',
                      isLead
                        ? 'bg-atf-navy text-white'
                        : 'bg-white text-atf-navy hover:bg-[#f4efe7]',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          'glass-border atf-pop grid size-14 place-items-center rounded-full font-sans text-lg font-medium',
                          isLead
                            ? 'bg-white/10 text-atf-amber'
                            : 'bg-atf-ivory text-atf-navy',
                        )}
                      >
                        {getInitials(member.name)}
                      </span>
                      <span
                        className={cn(
                          'pt-1 text-[11px] tabular-nums',
                          isLead ? 'text-white/45' : 'text-atf-muted',
                        )}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="mt-8">
                      <p
                        className={cn(
                          'text-xs font-medium',
                          isLead ? 'text-atf-amber' : 'text-atf-saffron-dark',
                        )}
                      >
                        {member.role}
                      </p>
                      <h3
                        className={cn(
                          'mt-1.5 text-balance font-sans text-lg font-medium leading-tight tracking-[-0.02em]',
                          isLead ? 'text-white' : 'text-atf-navy',
                        )}
                      >
                        {member.name}
                      </h3>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </Reveal>

        {/* Enquiry & Participation Strip */}
        <Reveal delay={120} className="mt-4" stagger="[data-atf-contact]">
          <aside className="rounded-3xl bg-atf-navy p-6 text-white sm:p-8">
            <div className="grid gap-7 lg:grid-cols-[0.95fr_1.65fr_auto] lg:items-center lg:gap-10">
              <div data-atf-contact>
                <h3 className="font-sans text-xl font-medium tracking-[-0.02em] text-white">
                  {committee.enquiryTitle}
                </h3>
                <a
                  href={`mailto:${committee.email}`}
                  className="atf-rise-sm mt-3 inline-flex items-center gap-2 text-[13px] font-medium text-white/75 transition-colors hover:text-atf-amber"
                >
                  <Mail className="size-4 shrink-0 text-atf-amber" aria-hidden="true" />
                  {committee.email}
                </a>
              </div>

              <ul className="grid gap-2 sm:grid-cols-2">
                {committee.convenors.map((convenor) => (
                  <li
                    key={convenor.id}
                    data-atf-contact
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.07] px-4 py-3"
                  >
                    <span className="min-w-0 truncate text-sm font-medium text-white">
                      {convenor.name}
                    </span>
                    <a
                      href={convenor.phoneHref}
                      title={`Call ${convenor.name} (Convenor)`}
                      className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-white/75 tabular-nums transition-colors hover:text-atf-amber"
                    >
                      <Phone className="size-3.5 shrink-0 text-atf-amber" aria-hidden="true" />
                      {convenor.phone}
                    </a>
                  </li>
                ))}
              </ul>

              <div data-atf-contact className="lg:justify-self-end">
                <ActionPill
                  href={committee.whatsappUrl}
                  label="Chat on WhatsApp"
                  icon={<MessageCircle className="size-4 shrink-0" aria-hidden="true" />}
                  variant="light"
                  className="w-full justify-between sm:w-auto"
                />
              </div>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
