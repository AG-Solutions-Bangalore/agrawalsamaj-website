import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Search } from 'lucide-react'
import type { CommitteeWing } from '@/constants'
import { cn } from '@/lib/utils'

interface WingTabsProps {
  wings: CommitteeWing[]
  totalCount: number
  query: string
  onQueryChange: (value: string) => void
}

export function WingTabs({ wings, query, onQueryChange }: WingTabsProps) {
  const { pathname } = useLocation()
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const nav = navRef.current
    const activeLink = nav?.querySelector<HTMLElement>('a[aria-current="page"]')
    if (!nav || !activeLink) return

    const navRect = nav.getBoundingClientRect()
    const linkRect = activeLink.getBoundingClientRect()
    const isFullyVisible = linkRect.left >= navRect.left && linkRect.right <= navRect.right - 1
    if (isFullyVisible) return

    const left = nav.scrollLeft + linkRect.left - navRect.left - (nav.clientWidth - linkRect.width) / 2
    nav.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
  }, [pathname])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition lg:px-4',
      isActive
        ? 'border-brand-800 bg-brand-800 text-cream-50 shadow-soft'
        : 'border-gold-500/30 bg-white text-ink-soft hover:border-brand-800/40 hover:bg-cream-100 hover:text-brand-900',
    )

  return (
    <div className="sticky top-[var(--ask-header-height,45px)] z-20 flex flex-col gap-3 rounded-2xl border border-gold-500/20 bg-white/95 p-2 shadow-soft backdrop-blur-md sm:top-[var(--ask-header-height,73px)] lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:p-4">
      <nav
        ref={navRef}
        className="-mx-0.5 flex items-center gap-2 overflow-x-auto overscroll-x-contain px-0.5 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:overflow-visible lg:px-0"
        aria-label="Committee wings"
      >
        {wings.map((wing) => (
          <NavLink key={wing.id} to={wing.path} className={linkClass}>
            {wing.shortName}
          </NavLink>
        ))}
      </nav>

      <label className="relative hidden w-full lg:block lg:w-72">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search member name or role…"
          aria-label="Search committee members"
          className="h-10 w-full rounded-full border border-gold-500/30 bg-cream-50 pl-10 pr-4 text-sm text-ink placeholder:text-muted/70 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
        />
      </label>
    </div>
  )
}
