import { useState, type ComponentType } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Clock,
  Crown,
  Download,
  FileText,
  HeartHandshake,
  HelpCircle,
  Image,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Tags,
  UserPlus,
  UserRound,
  Users,
} from 'lucide-react'
import { Logo } from '@/components/common'
import { Button } from '@/components/ui'
import {
  API_CONFIG,
  ORGANIZATION,
  ROUTES,
  getCrmNavGroupsForRole,
  type CrmNavGroup,
  type CrmNavIconKey,
} from '@/constants'
import { cn, getInitials } from '@/lib/utils'
import { clearCrmSession, getCrmSession } from '../api/crm.api'
import type { CrmSession } from '../types'

const NAV_ICONS: Record<CrmNavIconKey, ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  lifetime: BadgeCheck,
  patron: Crown,
  newRegistrations: UserPlus,
  pendingMid: Clock,
  family: Users,
  profile: UserRound,
  reports: Download,
  mahila: HeartHandshake,
  samaj: CalendarDays,
  blog: FileText,
  client: Building2,
  gallery: Image,
  testimonial: MessageSquare,
  faq: HelpCircle,
  category: Tags,
}

function roleLabel(session: CrmSession): string {
  switch (session.user.user_type_id) {
    case '3':
      return 'Super Admin'
    case '2':
      return 'Admin'
    default:
      return 'Member'
  }
}

function NavGroups({ groups, onNavigate }: { groups: CrmNavGroup[]; onNavigate?: () => void }) {
  return (
    <nav aria-label="CRM sections" className="space-y-4 pb-2">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-cream-100/45">
            {group.label}
          </p>
          <div className="mt-1.5 space-y-0.5">
            {group.items.map((item) => {
              const Icon = NAV_ICONS[item.icon]
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition',
                      isActive
                        ? 'bg-cream-100/12 text-cream-50 shadow-inner'
                        : 'text-cream-100/70 hover:bg-cream-100/8 hover:text-cream-50',
                    )
                  }
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </NavLink>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )
}

function SessionBadge({ session }: { session: CrmSession }) {
  const image = session.user.agrawal_image
    ? `${API_CONFIG.memberImagesUrl}${session.user.agrawal_image}`
    : undefined
  return (
    <div className="flex items-center gap-3">
      {image ? (
        <img
          src={image}
          alt={session.user.name}
          className="size-10 shrink-0 rounded-full object-cover ring-2 ring-gold-400/50"
        />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-500 text-sm font-bold text-brand-950 ring-2 ring-gold-300/40">
          {getInitials(session.user.name || 'Member')}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-cream-50">
          {session.user.name || 'Member'}
        </p>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-300">
          {roleLabel(session)}
        </p>
      </div>
    </div>
  )
}

export function CrmShell() {
  const navigate = useNavigate()
  const [session, setSession] = useState<CrmSession | null>(() => getCrmSession())

  if (!session) {
    return <Navigate to={ROUTES.login} replace />
  }

  const navGroups = getCrmNavGroupsForRole(session.user.user_type_id)

  function handleLogout() {
    clearCrmSession()
    setSession(null)
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <div className="min-h-screen bg-cream-100">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 border-b border-brand-950/20 bg-brand-950 text-cream-50 lg:hidden print:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Logo tone="light" compact />
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-gold-500 text-xs font-bold text-brand-950">
              {getInitials(session.user.name || 'Member')}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-cream-100 hover:bg-cream-100/10"
              aria-label="Log out"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
        <div
          className="flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="CRM sections"
        >
          {navGroups.flatMap((group) => group.items).map((item) => {
            const Icon = NAV_ICONS[item.icon]
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition',
                    isActive
                      ? 'bg-gold-500 text-brand-950'
                      : 'bg-cream-100/10 text-cream-100/80',
                  )
                }
              >
                <Icon className="size-3.5" />
                {item.label}
              </NavLink>
            )
          })}
        </div>
      </header>

      <div className="flex w-full">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 p-5 text-cream-50 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.45)] lg:flex print:hidden">
          <Logo tone="light" compact to={ROUTES.crm} />
          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">
            {ORGANIZATION.shortName} CRM
          </p>
          <div className="relative mt-5 min-h-0 flex-1">
            <div className="h-full overflow-y-auto overscroll-contain pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <NavGroups groups={navGroups} />
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-brand-950 to-transparent"
              aria-hidden="true"
            />
          </div>
          <div className="mt-5 space-y-3 border-t border-cream-100/10 pt-4">
            <SessionBadge session={session} />
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full border-cream-100/20 bg-cream-100/5 text-cream-50 hover:border-cream-100/35 hover:bg-cream-100/10"
            >
              <LogOut className="size-3.5" /> Log out
            </Button>
            <NavLink
              to={ROUTES.home}
              className="block text-center text-[11px] font-semibold text-cream-100/50 hover:text-cream-100"
            >
              Back to website
            </NavLink>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
