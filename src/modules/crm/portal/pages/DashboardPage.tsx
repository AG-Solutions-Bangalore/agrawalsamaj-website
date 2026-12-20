import { Link } from 'react-router-dom'
import {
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
import { getCrmSession, isCrmAdmin, isCrmSuperAdmin } from '../api/crm.api'

const METRIC_CARDS = [
  {
    key: 'life',
    title: 'Life Time Members',
    description: 'All active lifetime members of the Samaj.',
    to: ROUTES.crmLifeTimeMembers,
    icon: BadgeCheck,
  },
  {
    key: 'patron',
    title: 'Patron Members',
    description: 'Patron life members and their contributions.',
    to: ROUTES.crmPatronMembers,
    icon: Crown,
  },
  {
    key: 'new',
    title: 'New Registrations',
    description: 'Recent applications awaiting MID assignment.',
    to: ROUTES.crmNewRegistrations,
    icon: UserPlus,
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
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-6 text-cream-50 shadow-card sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full border border-gold-400/25" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-300">
            {superAdmin ? 'Super Admin' : admin ? 'Admin' : 'Member'} Dashboard
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
            Welcome, {name}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-100/75">
            Manage memberships, track new registrations, and keep member and family details up to
            date.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink to={ROUTES.crmProfile} variant="gold" size="md">
              <UserRound className="size-4" /> Update My Profile
            </ButtonLink>
            {admin ? (
              <ButtonLink
                to={ROUTES.crmReports}
                variant="outline"
                size="md"
                className="border-cream-100/30 bg-cream-100/10 text-cream-50 hover:border-cream-100/50 hover:bg-cream-100/20"
              >
                <Download className="size-4" /> Reports & Downloads
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </section>

      {admin ? (
        <section aria-label="Membership lists" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {METRIC_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.key}
                to={card.to}
                className="group rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-800 transition group-hover:bg-brand-800 group-hover:text-cream-50">
                  <Icon className="size-5" />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold text-brand-900">{card.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{card.description}</p>
              </Link>
            )
          })}
        </section>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-brand-700" />
            <h2 className="font-display text-lg font-bold text-brand-900">Family Members</h2>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            View and update family members linked to your membership.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ButtonLink to={ROUTES.crmFamilyMembers} variant="outline" size="sm">
              View family members
            </ButtonLink>
            <ButtonLink to={ROUTES.crmFamilyMemberNew} size="sm">
              Add family member
            </ButtonLink>
          </div>
        </div>
        {admin ? (
          <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center gap-2">
              <HeartHandshake className="size-4 text-brand-700" />
              <h2 className="font-display text-lg font-bold text-brand-900">Community Events</h2>
            </div>
            <p className="mt-1 text-sm text-ink-soft">
              Browse Mahila Mandal and Samaj events registered with the CRM.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink to={ROUTES.crmMahilaEvents} variant="outline" size="sm">
                Mahila events
              </ButtonLink>
              <ButtonLink to={ROUTES.crmSamajEvents} variant="outline" size="sm">
                Samaj events
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-bold text-brand-900">Quick Navigation</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {navGroups
            .filter((group) => group.label !== 'Overview')
            .map((group) => (
              <div key={group.label}>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                  {group.label}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="rounded-full border border-brand-900/10 px-3 py-1 text-xs font-semibold text-brand-800 transition hover:border-brand-700 hover:bg-brand-50"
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
