import { useEffect, useMemo, useRef, useState } from 'react'
import { Building2, ChevronLeft, ChevronRight, Crown, Handshake, Search, Store, UtensilsCrossed, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GlassTabs } from '@/components/ui/liquid-glass/glass-tabs'
import { gsap, prefersReducedMotion, refreshScrollTriggers, useGSAP } from '../lib/motion'
import type { TradeFairPageData } from '../types'
import { Reveal } from './Reveal'
import { SectionIntro } from './SectionIntro'

interface ExhibitorsSectionProps {
  content: TradeFairPageData
}

const ITEMS_PER_PAGE = 18

const TAB_ICONS: Record<string, typeof Building2> = {
  premium: Crown,
  b2b: Handshake,
  b2c: Store,
  food: UtensilsCrossed,
  kiosk: Building2,
}

/** Category-tabbed 2025 exhibitor directory with search and pagination. */
export function ExhibitorsSection({ content }: ExhibitorsSectionProps) {
  const { exhibitorGroups, gallery } = content
  const [activeGroupId, setActiveGroupId] = useState(exhibitorGroups[0]?.id ?? '')
  const [page, setPage] = useState(0)
  const [query, setQuery] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)
  const didMountRef = useRef(false)

  const activeGroup =
    exhibitorGroups.find((group) => group.id === activeGroupId) ?? exhibitorGroups[0]

  const trimmedQuery = query.trim()

  const filtered = useMemo(() => {
    if (!activeGroup) return []
    const needle = trimmedQuery.toLowerCase()
    if (!needle) return activeGroup.items
    return activeGroup.items.filter((item) => item.toLowerCase().includes(needle))
  }, [activeGroup, trimmedQuery])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const safePage = Math.min(page, totalPages - 1)
  const visible = trimmedQuery
    ? filtered
    : filtered.slice(safePage * ITEMS_PER_PAGE, (safePage + 1) * ITEMS_PER_PAGE)

  function selectGroup(id: string) {
    setActiveGroupId(id)
    setPage(0)
  }

  function stepPage(delta: number) {
    setPage((current) => (current + delta + totalPages) % totalPages)
  }

  // Cascade the directory tiles after switching category or page (not on first paint).
  useGSAP(() => {
    const node = panelRef.current
    if (!node) return
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    if (prefersReducedMotion()) return
    const items = Array.from(node.querySelectorAll<HTMLElement>('[data-atf-exhibitor-item]'))
    if (items.length === 0) return
    gsap.fromTo(
      items,
      { autoAlpha: 0, y: 8 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.35,
        ease: 'power2.out',
        stagger: 0.015,
        clearProps: 'transform',
      },
    )
  }, { scope: panelRef, dependencies: [activeGroupId, safePage], revertOnUpdate: true })

  // Directory height changes with tabs, filters and paging; re-measure reveals below it.
  useEffect(() => {
    const id = window.setTimeout(() => {
      refreshScrollTriggers()
    }, 150)
    return () => window.clearTimeout(id)
  }, [activeGroupId, safePage, trimmedQuery])

  if (!activeGroup) return null

  return (
    <section
      id="exhibitors"
      className="scroll-mt-[86px] bg-atf-ivory py-10 sm:scroll-mt-[118px] sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Our proud exhibitors –"
          accentTitle="2025"
          description="Category-wise directory of brands that exhibited last year."
        />

        <Reveal>
          {/* Category Tabs + Search */}
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="atf-no-scrollbar -mx-4 overflow-x-auto px-4 pb-1 pt-2 sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0">
              <GlassTabs
                aria-label="Exhibitor categories"
                value={activeGroup.id}
                onValueChange={selectGroup}
                size="md"
                highlightClassName="bg-atf-navy"
                className="atf-exhibitor-tabs glass-border bg-white/70! shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_8px_20px_-14px_rgb(16_29_63/0.45)] backdrop-blur-md"
                options={exhibitorGroups.map((group) => {
                  const TabIcon = TAB_ICONS[group.id] ?? Building2
                  return {
                    value: group.id,
                    icon: (
                      <TabIcon
                        className="atf-tab-icon size-3.5 text-atf-saffron-dark"
                        aria-hidden="true"
                      />
                    ),
                    label: (
                      <span className="inline-flex items-center gap-1.5">
                        <span>{group.label}</span>
                        <span className="atf-tab-count rounded-full bg-atf-navy/[0.06] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-atf-slate">
                          {group.items.length}
                        </span>
                      </span>
                    ),
                  }
                })}
              />
            </div>

            <div className="group relative w-full lg:max-w-[260px]">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-atf-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(0)
                }}
                placeholder={`Search ${activeGroup.label}…`}
                aria-label={`Search ${activeGroup.label} exhibitors`}
                className="h-11 w-full rounded-full bg-white pl-10 pr-10 text-[13px] text-atf-navy shadow-[0_1px_0_rgb(16_29_63/0.04)] transition-shadow duration-200 placeholder:text-atf-muted focus:outline-none focus:ring-2 focus:ring-atf-saffron/40 [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setPage(0)
                  }}
                  aria-label="Clear search"
                  className="glass-border atf-pop absolute right-2.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full bg-atf-ivory text-atf-slate transition-colors hover:bg-atf-saffron hover:text-white"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Directory Panel */}
          <div
            ref={panelRef}
            role="region"
            id={`exhibitor-panel-${activeGroup.id}`}
            aria-label={`${activeGroup.label} exhibitors`}
            className="rounded-3xl bg-white p-4 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
              <p className="text-sm font-medium text-atf-navy">
                {activeGroup.label}{' '}
                <span className="font-normal text-atf-slate">— {activeGroup.subtitle}</span>
              </p>
              <p className="text-xs text-atf-muted">
                Showing {visible.length} of {filtered.length} exhibitors
                {!trimmedQuery && totalPages > 1
                  ? ` • Page ${safePage + 1} of ${totalPages}`
                  : ''}
              </p>
            </div>

            <div className="relative flex items-center gap-2 sm:gap-3">
              {!trimmedQuery && totalPages > 1 ? (
                <button
                  type="button"
                  onClick={() => stepPage(-1)}
                  aria-label="Previous exhibitors page"
                  className="glass-border hidden size-10 shrink-0 place-items-center rounded-full bg-atf-ivory text-atf-navy transition-colors hover:bg-atf-navy hover:text-white sm:grid"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
              ) : null}

              <div className="grid w-full flex-1 gap-4 xl:grid-cols-[1.85fr_0.75fr] xl:items-stretch">
                {filtered.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl bg-[#f4efe7] p-8 text-center">
                    <p className="font-sans text-lg font-medium text-atf-navy">
                      No matching exhibitors
                    </p>
                    <p className="mt-1 text-xs text-atf-slate">
                      Nothing in {activeGroup.label} matches “{trimmedQuery}”.
                    </p>
                  </div>
                ) : (
                  <ul className="grid content-start gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {visible.map((item) => (
                      <li
                        key={item}
                        data-atf-exhibitor-item
                        className="flex items-center gap-2.5 rounded-xl bg-[#f7f3ec] px-3.5 py-2.5 text-xs font-medium text-atf-navy transition-colors hover:bg-[#efe8dc]"
                      >
                        <span
                          className="size-1.5 shrink-0 rounded-full bg-atf-saffron"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 truncate" title={item}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Exhibitors Count Visual Card */}
                <figure
                  data-atf-exhibitor-item
                  className="group relative flex min-h-[160px] flex-col justify-end overflow-hidden rounded-2xl bg-atf-navy p-5 text-white xl:min-h-[200px]"
                >
                  <img
                    src={gallery.featured.image}
                    alt="Exhibitors at the previous trade fair edition"
                    width={756}
                    height={372}
                    loading="lazy"
                    decoding="async"
                    className="atf-zoom absolute inset-0 size-full object-cover opacity-55"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-atf-navy via-atf-navy/55 to-transparent"
                    aria-hidden="true"
                  />
                  <figcaption className="relative">
                    <p className="font-sans text-[1.7rem] font-medium leading-none tracking-[-0.03em] text-white tabular-nums">
                      156+
                    </p>
                    <p className="mt-2 text-sm font-medium leading-tight text-white">
                      Exhibitors in the previous edition
                    </p>
                    <p className="mt-1.5 text-[11px] leading-snug text-white/75">
                      {content.exhibitorDirectoryLabel}
                    </p>
                  </figcaption>
                </figure>
              </div>

              {!trimmedQuery && totalPages > 1 ? (
                <button
                  type="button"
                  onClick={() => stepPage(1)}
                  aria-label="Next exhibitors page"
                  className="glass-border hidden size-10 shrink-0 place-items-center rounded-full bg-atf-ivory text-atf-navy transition-colors hover:bg-atf-navy hover:text-white sm:grid"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {/* Pagination Dots & Mobile Arrows */}
            {!trimmedQuery && totalPages > 1 ? (
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => stepPage(-1)}
                  aria-label="Previous page"
                  className="glass-border grid size-8 place-items-center rounded-full bg-[#f4efe7] text-atf-navy sm:hidden"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
                <div
                  className="flex items-center gap-2"
                  role="navigation"
                  aria-label="Exhibitor directory pages"
                >
                  {Array.from({ length: totalPages }).map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      onClick={() => setPage(dotIdx)}
                      aria-label={`Page ${dotIdx + 1}`}
                      aria-current={dotIdx === safePage ? 'page' : undefined}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        dotIdx === safePage
                          ? 'w-6 bg-atf-navy'
                          : 'w-1.5 bg-atf-navy/20 hover:bg-atf-navy/40',
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => stepPage(1)}
                  aria-label="Next page"
                  className="glass-border grid size-8 place-items-center rounded-full bg-[#f4efe7] text-atf-navy sm:hidden"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
