import { useMemo, useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'
import { SectionHeading } from '@/components/common'
import { cn } from '@/lib/utils'
import { useFaq } from '../hooks/useFaq'
import type { FaqGroup, FaqItem } from '../types'

interface FaqSectionProps {
  slug: string
}

/**
 * API records use `faq_sort` (1, 1.1, 2, 2.1…) and only the first record of a
 * section carries `faq_heading`; the rest have `faq_heading: null`. Build the
 * grouped structure from that sequence.
 */
function groupFaqs(faqs: FaqItem[]): FaqGroup[] {
  const groups: FaqGroup[] = []

  for (const faq of faqs) {
    const isNewGroup = Boolean(faq.heading) || groups.length === 0
    if (isNewGroup) {
      groups.push({
        key: faq.heading ?? faq.id,
        heading: faq.heading,
        items: [faq],
      })
      continue
    }
    groups[groups.length - 1].items.push(faq)
  }

  return groups
}

export function FaqSection({ slug }: FaqSectionProps) {
  const { data: faqs } = useFaq(slug)
  const [openId, setOpenId] = useState<string | null>(null)

  const groups = useMemo(() => groupFaqs(faqs ?? []), [faqs])

  if (!faqs || faqs.length === 0) return null

  return (
    <section className="border-t border-gold-500/15 bg-cream-50 py-10 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHeading
          title="Frequently Asked Questions"
          eyebrow="Helpful Answers"
          icon={<HelpCircle className="size-4" />}
        />

        <div className="space-y-5">
          {groups.map((group, groupIndex) => (
            <div
              key={group.key}
              className="overflow-hidden rounded-2xl border border-gold-500/20 bg-white shadow-soft"
            >
              {group.heading ? (
                <div className="flex items-center gap-3 border-b border-gold-500/15 bg-gradient-to-r from-brand-900 to-brand-800 px-4 py-3 sm:px-5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-500/20 font-display text-[11px] font-bold text-gold-200">
                    {String(groupIndex + 1).padStart(2, '0')}
                  </span>
                  <h3 className="min-w-0 font-display text-sm font-bold leading-snug text-cream-50 sm:text-base">
                    {group.heading}
                  </h3>
                </div>
              ) : null}

              <div className="divide-y divide-gold-500/15">
                {group.items.map((faq) => {
                  const isOpen = openId === faq.id
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${faq.id}`}
                        onClick={() => setOpenId(isOpen ? null : faq.id)}
                        className={cn(
                          'flex w-full items-start justify-between gap-3 px-4 py-4 text-left font-display text-sm font-bold text-ink transition sm:px-5 sm:text-base',
                          isOpen ? 'bg-cream-100/70' : 'hover:bg-cream-100/60',
                        )}
                      >
                        <span className="min-w-0 flex-1">{faq.question}</span>
                        <span
                          className={cn(
                            'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-gold-500/25 text-brand-700 transition',
                            isOpen && 'border-brand-700 bg-brand-700 text-cream-50',
                          )}
                        >
                          <ChevronDown
                            className={cn('size-3.5 transition-transform duration-200', isOpen && 'rotate-180')}
                          />
                        </span>
                      </button>
                      {isOpen ? (
                        <div
                          id={`faq-panel-${faq.id}`}
                          className="border-t border-gold-500/15 bg-cream-50/60 px-4 py-4 text-sm leading-relaxed text-ink-soft sm:px-5"
                        >
                          {faq.answer}
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
