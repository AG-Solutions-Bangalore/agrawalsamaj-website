import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BadgeCheck,
  Crown,
  Download,
  HeartHandshake,
  UserPlus,
  UserRound,
  Users,
} from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { ROUTES, getCrmNavGroupsForRole } from '@/constants'
import { cn } from '@/lib/utils'
import { getCrmSession, isCrmAdmin, isCrmSuperAdmin } from '../api/crm.api'

const METRIC_CARDS = [
  {
    key: 'life',
    title: 'Life Time Members',
    description: 'All active lifetime members of the Samaj.',
    to: ROUTES.crmLifeTimeMembers,
    icon: BadgeCheck,
    featured: true,
    chipClass: 'bg-white/10 text-gold-300',
  },
  {
    key: 'patron',
    title: 'Patron Members',
    description: 'Patron life members and their contributions.',
    to: ROUTES.crmPatronMembers,
    icon: Crown,
    featured: false,
    chipClass: 'bg-amber-50 text-amber-700',
  },
  {
    key: 'new',
    title: 'New Registrations',
    description: 'Recent applications awaiting MID assignment.',
    to: ROUTES.crmNewRegistrations,
    icon: UserPlus,
    featured: false,
    chipClass: 'bg-brand-50 text-brand-700',
  },
] as const

export function DashboardPage() {
  const session = getCrmSession()
  const name = session?.user.name || 'Member'
  const admin = isCrmAdmin(session)
  const superAdmin = isCrmSuperAdmin(session)
  const navGroups = getCrmNavGroupsForRole(session?.user.user_type_id)

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.07] bg-white px-3 py-1 text-[11px] font-semibold text-stone-600 shadow-sm">
            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            {superAdmin ? 'Super Admin' : admin ? 'Admin' : 'Member'} workspace
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.03em] text-stone-900 sm:text-4xl">
            Welcome back, {name}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-500">
            Manage memberships, track new registrations, and keep member and family details up to
            date.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:[&>*]:grow">
          <ButtonLink to={ROUTES.crmProfile} size="md">
            <UserRound className="size-4" /> Update My Profile
          </ButtonLink>
          {admin ? (
            <ButtonLink
              to={ROUTES.crmReports}
              variant="outline"
              size="md"
              className="border-black/10 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50"
            >
              <Download className="size-4" /> Reports &amp; Downloads
            </ButtonLink>
          ) : null}
        </div>
      </header>

      {admin ? (
        <section aria-label="Membership lists" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {METRIC_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.key}
                to={card.to}
                className={cn(
                  'group relative overflow-hidden rounded-3xl border p-5 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-card sm:p-6',
                  card.featured
                    ? 'border-transparent bg-[#1c1917] text-white'
                    : 'border-black/[0.06] bg-white',
                )}
              >
                {card.featured ? (
                  <span
                    className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-gold-500/25 blur-3xl"
                    aria-hidden="true"
                  />
                ) : null}
                <div className="relative flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      'grid size-11 place-items-center rounded-2xl',
                      card.chipClass,
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span
                    className={cn(
                      'grid size-8 place-items-center rounded-full transition',
                      card.featured
                        ? 'bg-white/10 text-white group-hover:bg-gold-400 group-hover:text-stone-900'
                        : 'bg-stone-100 text-stone-500 group-hover:bg-stone-900 group-hover:text-white',
                    )}
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <h2
                  className={cn(
                    'relative mt-5 font-display text-lg font-semibold',
                    card.featured ? 'text-white' : 'text-stone-900',
                  )}
                >
                  {card.title}
                </h2>
                <p
                  className={cn(
                    'relative mt-1.5 text-[13px] leading-relaxed',
                    card.featured ? 'text-white/60' : 'text-stone-500',
                  )}
                >
                  {card.description}
                </p>
              </Link>
            )
          })}
        </section>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
          <span className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Users className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-stone-900">Family Members</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-stone-500">
            View and update family members linked to your membership.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 max-sm:[&>*]:grow">
            <ButtonLink
              to={ROUTES.crmFamilyMembers}
              variant="outline"
              size="sm"
              className="border-black/10 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50"
            >
              View family members
            </ButtonLink>
            <ButtonLink to={ROUTES.crmFamilyMemberNew} size="sm">
              Add family member
            </ButtonLink>
          </div>
        </div>
        {admin ? (
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
            <span className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber-700">
              <HeartHandshake className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-lg font-semibold text-stone-900">
              Community Events
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-stone-500">
              Browse Mahila Mandal and Samaj events registered with the CRM.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 max-sm:[&>*]:grow">
              {superAdmin ? (
                <ButtonLink
                  to={ROUTES.crmMahilaEvents}
                  variant="outline"
                  size="sm"
                  className="border-black/10 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50"
                >
                  Mahila events
                </ButtonLink>
              ) : null}
              <ButtonLink
                to={ROUTES.crmSamajEvents}
                variant="outline"
                size="sm"
                className="border-black/10 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50"
              >
                Samaj events
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-[17px] font-semibold text-stone-900">Quick Navigation</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {navGroups
            .filter((group) => group.label !== 'Overview')
            .map((group) => (
              <div key={group.label}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                  {group.label}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="rounded-full border border-black/[0.07] bg-[#faf9f7] px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-white hover:text-stone-900"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  )
}
