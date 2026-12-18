import { useMemo, useState } from 'react'
import { Building2, ChevronLeft, ChevronRight, Crown, Handshake, Search, Store, UtensilsCrossed, X } from 'lucide-react'
import { cn } from '@/lib/utils'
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

/**
 * Interactive category-tabbed exhibitor directory from PDF Pages 24–26 with
 * paginated 3-column grid, search filter, and visual feature card matching Reference Image 2.
 */
export function ExhibitorsSection({ content }: ExhibitorsSectionProps) {
  const { exhibitorGroups, gallery } = content
  const [activeGroupId, setActiveGroupId] = useState(exhibitorGroups[0]?.id ?? '')
  const [page, setPage] = useState(0)
  const [query, setQuery] = useState('')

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

  if (!activeGroup) return null

  return (
    <section id="exhibitors" className="scroll-mt-[86px] sm:scroll-mt-[118px] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionIntro
          eyebrow="Previous Edition"
          title="Our Proud Exhibitors –"
          accentTitle="2025"
          description="Category-Wise Directory"
          badgeRight={`${safePage + 1} of ${totalPages}`}
        />

        <Reveal>
          {/* Interactive Category Tabs */}
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Exhibitor categories"
              className="atf-no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              {exhibitorGroups.map((group) => {
                const isActive = group.id === activeGroup.id
                const TabIcon = TAB_ICONS[group.id] ?? Building2
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    id={`exhibitor-tab-${group.id}`}
                    aria-selected={isActive}
                    aria-controls={`exhibitor-panel-${group.id}`}
                    onClick={() => selectGroup(group.id)}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition sm:text-[13px]',
                      isActive
                        ? 'border-atf-saffron bg-gradient-to-r from-[#ea5a13] to-[#f48224] text-white shadow-sm'
                        : 'border-[#eedfce] bg-white text-atf-navy hover:border-atf-saffron/60 hover:bg-[#fffaf4]',
                    )}
                  >
                    <TabIcon
                      className={cn('size-3.5', isActive ? 'text-white' : 'text-atf-saffron')}
                      aria-hidden="true"
                    />
                    <span>{group.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums',
                        isActive ? 'bg-white/20 text-white' : 'bg-[#fff4e8] text-atf-saffron-dark',
                      )}
                    >
                      {group.items.length}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="relative w-full lg:max-w-[250px]">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-atf-muted"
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
                className="h-10 w-full rounded-full border border-[#eedfce] bg-[#fffaf4] pl-9 pr-9 text-xs font-semibold text-atf-navy placeholder:text-atf-muted focus:border-atf-saffron focus:bg-white focus:outline-none focus:ring-2 focus:ring-atf-saffron/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setPage(0)
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-atf-line text-atf-slate hover:bg-atf-saffron hover:text-white"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Directory Panel with Arrow Controls + 3 Columns + Right Showcase Box */}
          <div
            role="tabpanel"
            id={`exhibitor-panel-${activeGroup.id}`}
            aria-labelledby={`exhibitor-tab-${activeGroup.id}`}
            className="relative rounded-3xl border border-[#eedfce] bg-white p-4 shadow-[0_18px_45px_-28px_rgba(16,29,63,0.18)] sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-atf-line/80 pb-3">
              <div>
                <p className="text-sm font-extrabold text-atf-navy">
                  {activeGroup.label}{' '}
                  <span className="font-semibold text-atf-saffron">• {activeGroup.subtitle}</span>
                </p>
              </div>
              <p className="text-xs font-bold text-atf-muted">
                Showing {visible.length} of {filtered.length} exhibitors
              </p>
            </div>

            <div className="relative flex items-center gap-2 sm:gap-3">
              {!trimmedQuery && totalPages > 1 ? (
                <button
                  type="button"
                  onClick={() => stepPage(-1)}
                  aria-label="Previous exhibitors page"
                  className="hidden size-9 shrink-0 place-items-center rounded-full border border-[#eedfce] bg-white text-atf-navy shadow-sm transition hover:border-atf-saffron hover:bg-atf-saffron hover:text-white sm:grid"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
              ) : null}

              <div className="grid w-full flex-1 gap-4 xl:grid-cols-[1.85fr_0.75fr] xl:items-stretch">
                {filtered.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-atf-line bg-[#fffaf4] p-8 text-center">
                    <p className="text-base font-extrabold text-atf-navy">No matching exhibitors</p>
                    <p className="mt-1 text-xs text-atf-slate">
                      Nothing in {activeGroup.label} matches “{trimmedQuery}”.
                    </p>
                  </div>
                ) : (
                  <ul className="grid content-start gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {visible.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 rounded-xl border border-[#f2e4d6] bg-[#fffdf9] px-3 py-2 text-xs font-bold text-atf-navy transition hover:border-atf-saffron/55 hover:bg-[#fff6eb]"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-atf-saffron/15 text-atf-saffron">
                          <Building2 className="size-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 truncate" title={item}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Right Exhibitors Count Visual Card */}
                <figure className="relative flex min-h-[160px] flex-col justify-end overflow-hidden rounded-2xl border border-[#eedfce] bg-atf-navy p-4 text-white xl:min-h-[200px]">
                  <img
                    src={gallery.featured.image}
                    alt="Exhibitors at Agrawal Trade Fair 2025"
                    width={756}
                    height={372}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover opacity-55"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#d94d0c]/95 via-[#101d3f]/55 to-transparent"
                    aria-hidden="true"
                  />
                  <figcaption className="relative">
                    <p className="text-2xl font-black leading-none text-white sm:text-[1.7rem]">
                      156+
                    </p>
                    <p className="mt-1 text-sm font-extrabold leading-tight text-white">
                      Exhibitors in the Previous Edition
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-white/90">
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
                  className="hidden size-9 shrink-0 place-items-center rounded-full border border-[#eedfce] bg-white text-atf-navy shadow-sm transition hover:border-atf-saffron hover:bg-atf-saffron hover:text-white sm:grid"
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
                  className="grid size-8 place-items-center rounded-full border border-[#eedfce] text-atf-navy sm:hidden"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
                <div className="flex items-center gap-2" role="navigation" aria-label="Exhibitor directory pages">
                  {Array.from({ length: totalPages }).map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      onClick={() => setPage(dotIdx)}
                      aria-label={`Page ${dotIdx + 1}`}
                      aria-current={dotIdx === safePage ? 'page' : undefined}
                      className={cn(
                        'h-2.5 rounded-full transition-all',
                        dotIdx === safePage
                          ? 'w-7 bg-atf-saffron'
                          : 'w-2.5 bg-[#ebd7c3] hover:bg-atf-saffron/60',
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => stepPage(1)}
                  aria-label="Next page"
                  className="grid size-8 place-items-center rounded-full border border-[#eedfce] text-atf-navy sm:hidden"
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
