import { useEffect, useState, type ComponentType } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarCheck,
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
  Menu,
  MessageSquare,
  Tags,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { Logo } from '@/components/common'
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
  bookings: CalendarCheck,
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

function UserAvatar({
  session,
  className,
}: {
  session: CrmSession
  className?: string
}) {
  const image = session.user.agrawal_image
    ? `${API_CONFIG.memberImagesUrl}${session.user.agrawal_image}`
    : undefined
  if (image) {
    return (
      <img
        src={image}
        alt={session.user.name || 'Member'}
        className={cn(
          'size-10 shrink-0 rounded-full object-cover ring-2 ring-white',
          className,
        )}
      />
    )
  }
  return (
    <span
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full bg-brand-900 text-xs font-bold text-gold-300 ring-2 ring-white',
        className,
      )}
    >
      {getInitials(session.user.name || 'Member')}
    </span>
  )
}

function NavGroups({ groups, onNavigate }: { groups: CrmNavGroup[]; onNavigate?: () => void }) {
  return (
    <nav aria-label="CRM sections" className="space-y-5 pb-2">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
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
                      'group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition-colors',
                      isActive
                        ? 'bg-stone-900 font-semibold text-white shadow-[0_10px_22px_-14px_rgba(28,25,23,0.85)]'
                        : 'font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={cn(
                          'size-[17px] shrink-0 transition-colors',
                          isActive
                            ? 'text-gold-300'
                            : 'text-stone-400 group-hover:text-stone-700',
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )
}

export function CrmShell() {
  const navigate = useNavigate()
  const [session, setSession] = useState<CrmSession | null>(() => getCrmSession())
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    if (!mobileNavOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileNavOpen(false)
    }
    function onResize() {
      if (window.innerWidth >= 1024) setMobileNavOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [mobileNavOpen])

  if (!session) {
    return <Navigate to={ROUTES.login} replace />
  }

  const navGroups = getCrmNavGroupsForRole(session.user.user_type_id)
  const closeMobileNav = () => setMobileNavOpen(false)

  function handleLogout() {
    clearCrmSession()
    setSession(null)
    setMobileNavOpen(false)
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <div className="crm-app min-h-screen text-stone-900">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/90 backdrop-blur-xl lg:hidden print:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileNavOpen}
              aria-controls="crm-mobile-sidebar"
              className="grid size-9 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white text-stone-700 transition hover:border-stone-300 hover:bg-stone-100 hover:text-stone-900 active:scale-95"
            >
              <Menu className="size-[18px]" />
            </button>
            <Logo compact to={ROUTES.crm} />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <UserAvatar session={session} className="size-8 text-[11px]" />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="grid size-9 place-items-center rounded-full border border-black/[0.08] bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sidebar drawer */}
      {mobileNavOpen && (
        <div
          id="crm-mobile-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label="CRM navigation"
          className="fixed inset-0 z-50 lg:hidden print:hidden"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMobileNav}
            className="absolute inset-0 h-full w-full cursor-default bg-stone-950/45 backdrop-blur-[2px] animate-[ask-fade_180ms_ease-out]"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[300px] max-w-[86vw] flex-col border-r border-black/[0.08] bg-white px-4 pb-4 pt-5 shadow-[24px_0_60px_-30px_rgba(28,25,23,0.55)] animate-[crm-drawer-in_260ms_cubic-bezier(0.22,1,0.36,1)]">
            <div className="flex items-center justify-between gap-2 px-2">
              <div onClick={closeMobileNav}>
                <Logo tone="dark" compact to={ROUTES.crm} />
              </div>
              <button
                type="button"
                onClick={closeMobileNav}
                aria-label="Close navigation menu"
                autoFocus
                className="grid size-9 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#f7f6f4] p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-900 text-gold-300">
                <Users className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-stone-900">
                  {ORGANIZATION.shortName} CRM
                </p>
                <p className="truncate text-[11px] text-stone-500">{roleLabel(session)}</p>
              </div>
            </div>

            <div className="relative mt-4 min-h-0 flex-1">
              <div className="h-full overflow-y-auto overscroll-contain pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <NavGroups groups={navGroups} onNavigate={closeMobileNav} />
              </div>
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent"
                aria-hidden="true"
              />
            </div>

            <div className="mt-4 space-y-3 border-t border-black/[0.06] pt-4">
              <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#f7f6f4] p-3">
                <UserAvatar session={session} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-stone-900">
                    {session.user.name || 'Member'}
                  </p>
                  <p className="truncate text-[11px] font-medium text-stone-500">
                    {roleLabel(session)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
              >
                <LogOut className="size-3.5" /> Log out
              </button>
              <NavLink
                to={ROUTES.home}
                onClick={closeMobileNav}
                className="-my-1.5 flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold text-stone-500 transition hover:text-stone-900"
              >
                Back to website <ArrowUpRight className="size-3" />
              </NavLink>
            </div>
          </aside>
        </div>
      )}

      <div className="flex w-full">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col border-r border-black/[0.06] bg-white px-4 pb-4 pt-5 lg:flex print:hidden">
          <div className="px-2">
            <Logo tone="dark" compact to={ROUTES.crm} />
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#f7f6f4] p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-900 text-gold-300">
              <Users className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-stone-900">
                {ORGANIZATION.shortName} CRM
              </p>
              <p className="truncate text-[11px] text-stone-500">{roleLabel(session)}</p>
            </div>
          </div>

          <div className="relative mt-4 min-h-0 flex-1">
            <div className="h-full overflow-y-auto overscroll-contain pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <NavGroups groups={navGroups} />
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent"
              aria-hidden="true"
            />
          </div>

          <div className="mt-4 space-y-3 border-t border-black/[0.06] pt-4">
            <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#f7f6f4] p-3">
              <UserAvatar session={session} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-stone-900">
                  {session.user.name || 'Member'}
                </p>
                <p className="truncate text-[11px] font-medium text-stone-500">
                  {roleLabel(session)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
            >
              <LogOut className="size-3.5" /> Log out
            </button>
            <NavLink
              to={ROUTES.home}
              className="-my-1.5 flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold text-stone-500 transition hover:text-stone-900"
            >
              Back to website <ArrowUpRight className="size-3" />
            </NavLink>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
