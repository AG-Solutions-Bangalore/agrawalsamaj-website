import { ArrowRight, Mail, MessageCircle, Phone, User } from 'lucide-react'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface CommitteeSectionProps {
  content: TradeFairPageData
}

/**
 * 5 horizontal committee cards + right Enquiry & Participation card with all 5 Convenor numbers
 * from PDF Pages 2, 3 & 23, matching Reference Image 2.
 */
export function CommitteeSection({ content }: CommitteeSectionProps) {
  const { committee } = content

  return (
    <section id="contact" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          eyebrow={committee.eyebrow}
          title="Organizing Committee &"
          accentTitle="Contact"
          description={committee.subtitle}
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.58fr_0.92fr] xl:items-stretch">
          {/* 5 Office Bearer Cards in a clean row */}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {committee.members.map((member, index) => (
              <li key={member.id} className="h-full last:col-span-2 sm:last:col-span-1">
                <Reveal delay={index * 60} className="h-full">
                  <article className="group flex h-full flex-col items-center justify-center rounded-2xl border border-[#eedfce] bg-white px-3 py-5 text-center shadow-[0_12px_28px_-22px_rgba(16,29,63,0.2)] transition duration-300 hover:-translate-y-1 hover:border-atf-saffron/55 hover:shadow-atf-soft">
                    <span className="glass-border grid size-12 place-items-center rounded-full bg-[#fff6ec] text-atf-saffron transition group-hover:bg-atf-saffron group-hover:text-white">
                      <User className="size-6" aria-hidden="true" />
                    </span>

                    <span className="mt-3 inline-flex items-center rounded-md bg-gradient-to-r from-[#ea5a13] to-[#f48224] px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                      {member.role}
                    </span>

                    <h3 className="mt-2 font-sans text-sm font-extrabold leading-tight text-atf-navy">
                      {member.name}
                    </h3>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>

          {/* Right For Enquiry & Participation Box */}
          <Reveal delay={120} className="h-full">
            <aside className="flex h-full flex-col justify-between rounded-2xl border border-[#eedfce] bg-[#fffaf4] p-5 shadow-[0_12px_28px_-22px_rgba(16,29,63,0.2)]">
              <div>
                <h3 className="font-sans text-sm font-extrabold text-[#d94d0c] sm:text-base">
                  {committee.enquiryTitle}
                </h3>

                {/* All 5 Convenor Hotlines from PDF */}
                <div className="mt-3 flex items-start gap-2.5">
                  <span className="glass-border mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-atf-saffron text-white">
                    <Phone className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs font-bold text-atf-navy">
                    {committee.convenors.map((convenor, idx) => (
                      <span key={convenor.id} className="inline-flex items-center gap-1">
                        <a
                          href={convenor.phoneHref}
                          title={`Call ${convenor.name} (Convenor)`}
                          className="transition hover:text-atf-saffron hover:underline"
                        >
                          {convenor.phone}
                        </a>
                        <span className="text-[10px] font-medium text-atf-slate">
                          ({convenor.name.split(' ')[0]})
                        </span>
                        {idx < committee.convenors.length - 1 ? (
                          <span className="text-atf-muted" aria-hidden="true">
                            |
                          </span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Email */}
                <div className="mt-3 flex items-center gap-2.5">
                  <span className="glass-border grid size-7 shrink-0 place-items-center rounded-full bg-atf-saffron/15 text-atf-saffron">
                    <Mail className="size-3.5" aria-hidden="true" />
                  </span>
                  <a
                    href={`mailto:${committee.email}`}
                    className="text-xs font-bold text-atf-navy transition hover:text-atf-saffron sm:text-sm"
                  >
                    {committee.email}
                  </a>
                </div>
              </div>

              <a
                href={committee.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#22a855] px-5 text-xs font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1b8c46] sm:text-sm"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Chat on WhatsApp
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
