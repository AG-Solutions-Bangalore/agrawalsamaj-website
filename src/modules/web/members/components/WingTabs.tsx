import { NavLink } from 'react-router-dom'
import { Search, Users } from 'lucide-react'
import { ROUTES, type CommitteeWing } from '@/constants'
import { cn } from '@/lib/utils'

interface WingTabsProps {
  wings: CommitteeWing[]
  totalCount: number
  query: string
  onQueryChange: (value: string) => void
}

export function WingTabs({ wings, totalCount, query, onQueryChange }: WingTabsProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition',
      isActive
        ? 'border-brand-800 bg-brand-800 text-cream-50 shadow-soft'
        : 'border-gold-500/30 bg-white text-ink-soft hover:border-brand-800/40 hover:bg-cream-100 hover:text-brand-900',
    )

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-gold-500/20 bg-white/90 p-4 shadow-soft lg:flex-row lg:items-center lg:justify-between">
      <nav className="flex flex-wrap items-center gap-2" aria-label="Committee wings">
        <NavLink to={ROUTES.members} end className={linkClass}>
          <Users className="size-3.5" />
          All Members ({totalCount})
        </NavLink>
        {wings.map((wing) => (
          <NavLink key={wing.id} to={wing.path} className={linkClass}>
            {wing.shortName}
          </NavLink>
        ))}
      </nav>

      <label className="relative block w-full lg:w-72">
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
