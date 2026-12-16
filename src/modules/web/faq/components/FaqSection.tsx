import { useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'
import { SectionHeading } from '@/components/common'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useFaq } from '../hooks/useFaq'

interface FaqSectionProps {
  slug: string
}

export function FaqSection({ slug }: FaqSectionProps) {
  const { data: faqs } = useFaq(slug)
  const [openId, setOpenId] = useState<string | null>(null)

  if (!faqs || faqs.length === 0) return null

  return (
    <section className="border-t border-gold-500/15 bg-cream-50 py-10 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHeading
          title="Frequently Asked Questions"
          eyebrow="Helpful Answers"
          icon={<HelpCircle className="size-4" />}
        />
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openId === faq.id
            const showHeading = Boolean(faq.heading) && faq.heading !== faqs[index - 1]?.heading
            return (
              <div key={faq.id} className="space-y-3">
                {showHeading ? (
                  <h3 className="pt-2 text-xs font-bold uppercase tracking-[0.18em] text-gold-600">
                    {faq.heading}
                  </h3>
                ) : null}
              <Card className="overflow-hidden border-gold-500/20">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-ink transition hover:bg-cream-100/60"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-brand-700 transition-transform duration-200',
                      isOpen && 'rotate-180',
                    )}
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-gold-500/15 px-5 py-4 text-sm leading-relaxed text-ink-soft">
                    {faq.answer}
                  </div>
                ) : null}
              </Card>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
