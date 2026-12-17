import { useId, useState } from 'react'
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  HelpCircle,
  MessagesSquare,
} from 'lucide-react'
import { ORGANIZATION, ROUTES } from '@/constants'
import { ButtonLink } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { FaqItem } from '../types'

interface FaqGroup {
  key: string
  heading?: string
  items: FaqItem[]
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

function Ornament({ className }: { className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center gap-2 text-gold-500', className)}
      aria-hidden="true"
    >
      <span className="h-px w-9 bg-gradient-to-r from-transparent to-gold-400/80" />
      <Heart className="size-3" />
      <span className="h-px w-9 bg-gradient-to-l from-transparent to-gold-400/80" />
    </span>
  )
}

function FaqBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-24 top-8 size-72 rounded-full bg-gold-200/30 blur-3xl" />
      <div className="absolute -right-20 bottom-0 size-80 rounded-full bg-brand-100/40 blur-3xl" />
      <svg
        className="absolute -right-28 -top-28 hidden size-[420px] text-gold-500/20 lg:block"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="190" stroke="currentColor" strokeDasharray="2 8" />
        <circle cx="200" cy="200" r="140" stroke="currentColor" />
        <circle cx="200" cy="200" r="96" stroke="currentColor" strokeDasharray="1 6" />
        <path
          d="M200 10v28M200 362v28M10 200h28M362 200h28"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

interface FaqPanelProps {
  items: FaqItem[]
  eyebrow?: string
  title?: string
  description?: string
  className?: string
}

/**
 * Reusable FAQ panel — purely presentational: pass `items` from any page or
 * data source. Groups items by `heading` (API `faq_heading`), lets visitors
 * switch group via topic tabs, and shows answers in a smooth accordion.
 */
export function FaqPanel({
  items,
  eyebrow = 'Helpful Answers',
  title = 'Frequently Asked Questions',
  description = `Quick answers about membership, events, seva and community support at ${ORGANIZATION.displayName}.`,
  className,
}: FaqPanelProps) {
  const headingId = useId()
  const [titleFirstLine, ...titleRest] = title.split(' ')
  const titleSecondLine = titleRest.join(' ')
  const groups = groupFaqs(items)
  const [groupIndex, setGroupIndex] = useState(0)
  const safeGroupIndex = Math.min(groupIndex, Math.max(groups.length - 1, 0))
  const activeGroup = groups[safeGroupIndex]
  const visibleItems = activeGroup?.items ?? []

  const [openId, setOpenId] = useState<string | null>(() => items[0]?.id ?? null)

  if (items.length === 0) return null

  const selectGroup = (index: number) => {
    setGroupIndex(index)
    setOpenId(groups[index]?.items[0]?.id ?? null)
  }

  const groupLabel = activeGroup?.heading ?? 'Community FAQ'
  const multiGroup = groups.length > 1

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'relative overflow-hidden border-t border-gold-500/15 bg-gradient-to-b from-cream-50 via-cream-100/70 to-cream-100 py-12 sm:py-16',
        className,
      )}
    >
      <FaqBackdrop />

      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-12">
        {/* Left: heading, description, topic tabs, contact card */}
        <div className="lg:sticky lg:top-24">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-gold-600">
            <span className="h-px w-6 bg-gold-500/60" aria-hidden="true" />
            {eyebrow}
          </p>

          <h2
            id={headingId}
            className="mt-3 font-display text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.06] tracking-tight"
          >
            <span className="block text-ink">{titleFirstLine}</span>
            {titleSecondLine ? <span className="block text-brand-700">{titleSecondLine}</span> : null}
          </h2>

          <Ornament className="mt-5" />

          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft sm:text-[15px]">
            {description}
          </p>

          {multiGroup ? (
            <div className="mt-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                Browse by topic
              </p>
              <div
                className="mt-3 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
                role="tablist"
                aria-label="FAQ topics"
              >
                {groups.map((group, index) => {
                  const isActive = index === safeGroupIndex
                  return (
                    <button
                      key={group.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectGroup(index)}
                      className={cn(
                        'flex shrink-0 items-center gap-2.5 rounded-full border px-3.5 py-2 text-left text-xs font-semibold transition lg:rounded-xl lg:px-4 lg:py-2.5 lg:text-sm',
                        isActive
                          ? 'border-brand-800 bg-brand-800 text-cream-50 shadow-soft'
                          : 'border-gold-500/20 bg-white/70 text-ink-soft hover:border-brand-700/30 hover:bg-white hover:text-brand-800',
                      )}
                    >
                      <span
                        className={cn(
                          'font-display text-[11px] font-bold',
                          isActive ? 'text-gold-300' : 'text-gold-600',
                        )}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{group.heading ?? `Topic ${index + 1}`}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          <div className="relative mt-8 hidden overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 p-6 text-cream-50 shadow-card lg:block">
            <div
              className="absolute -right-10 -top-10 size-36 rounded-full border border-gold-400/20"
              aria-hidden="true"
            />
            <div
              className="absolute -right-4 -top-4 size-20 rounded-full border border-gold-400/20"
              aria-hidden="true"
            />
            <span className="grid size-10 place-items-center rounded-full bg-gold-500/15 text-gold-300">
              <MessagesSquare className="size-4" aria-hidden="true" />
            </span>
            <p className="mt-3 font-display text-lg font-bold">Still have questions?</p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-cream-100/75">
              Our team is happy to help you with membership, events and seva
              opportunities.
            </p>
            <ButtonLink to={ROUTES.contact} size="sm" variant="gold" className="mt-4 gap-1.5">
              Contact Us
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>

        {/* Right: accordion card */}
        <div className="overflow-hidden rounded-[1.75rem] border border-gold-500/20 bg-white/90 shadow-card backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-500/15 bg-gradient-to-r from-cream-50 via-white to-white px-5 py-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-800 text-cream-50 shadow-soft">
                <HelpCircle className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-base font-bold leading-tight text-brand-900">
                  Answers &amp; Guidance
                </p>
                <p className="mt-0.5 truncate text-[10.5px] font-bold uppercase tracking-[0.16em] text-gold-600">
                  {groupLabel}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-gold-500/25 bg-gold-50 px-3 py-1 text-[11px] font-bold text-gold-700">
              {visibleItems.length} {visibleItems.length === 1 ? 'Question' : 'Questions'}
            </span>
          </div>

          <div className="divide-y divide-gold-500/12">
            {visibleItems.map((faq, index) => {
              const isOpen = openId === faq.id
              const panelId = `${headingId}-panel-${faq.id}`
              const buttonId = `${headingId}-question-${faq.id}`
              return (
                <div key={faq.id}>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className={cn(
                      'group/item flex w-full items-start gap-3 px-5 py-5 text-left transition sm:gap-4 sm:px-7',
                      isOpen
                        ? 'bg-gradient-to-r from-brand-50/80 via-cream-50/60 to-transparent'
                        : 'hover:bg-cream-50/70',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 w-7 shrink-0 font-display text-sm font-bold transition',
                        isOpen ? 'text-brand-700' : 'text-gold-600',
                      )}
                      aria-hidden="true"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={cn(
                        'min-w-0 flex-1 font-display text-[15px] font-bold leading-snug transition sm:text-[17px]',
                        isOpen
                          ? 'text-brand-900'
                          : 'text-ink group-hover/item:text-brand-800',
                      )}
                    >
                      {faq.question}
                    </span>
                    <span
                      className={cn(
                        'mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border transition sm:size-8',
                        isOpen
                          ? 'rotate-180 border-brand-700 bg-brand-700 text-cream-50'
                          : 'border-gold-500/30 bg-white text-brand-700 group-hover/item:border-brand-700/40',
                      )}
                      aria-hidden="true"
                    >
                      <ChevronDown className="size-3.5" />
                    </span>
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    className={cn(
                      'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 pl-[3.75rem] pr-8 sm:px-7 sm:pb-6 sm:pl-[4.4rem] sm:pr-16">
                        <p className="rounded-2xl border border-gold-500/15 bg-cream-50/80 px-4 py-3 text-sm leading-relaxed text-ink-soft whitespace-pre-line">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Mobile contact card (desktop version lives in the sticky left column) */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 p-5 text-cream-50 shadow-card sm:p-6 lg:hidden">
          <div
            className="absolute -right-10 -top-10 size-32 rounded-full border border-gold-400/20"
            aria-hidden="true"
          />
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-300">
              <MessagesSquare className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-bold">Still have questions?</p>
              <p className="mt-1 text-xs leading-relaxed text-cream-100/75">
                Our team is happy to help you with membership, events and seva
                opportunities.
              </p>
              <ButtonLink to={ROUTES.contact} size="sm" variant="gold" className="mt-3 gap-1.5">
                Contact Us
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
