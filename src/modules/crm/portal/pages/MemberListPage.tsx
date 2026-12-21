import { useDeferredValue, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eye, KeyRound, Pencil, Printer, RefreshCw, Search, X } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, Input, Select } from '@/components/ui'
import { ROUTES, buildRoutePath } from '@/constants'
import { formatDate, formatINR } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import {
  fetchCrmMemberList,
  getCrmSession,
  isCrmSuperAdmin,
} from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmTableSkeleton } from '../components/skeletons'
import type { CrmListKind, CrmMember } from '../types'

interface MemberListPageProps {
  kind: CrmListKind
}

const LIST_META: Record<
  CrmListKind,
  { title: string; description: string; empty: string }
> = {
  life: {
    title: 'Life Time Members',
    description: 'List of all active lifetime members in the system.',
    empty: 'No lifetime members found.',
  },
  patron: {
    title: 'Patron Members',
    description: 'List of all active patron members in the system.',
    empty: 'No patron members found.',
  },
  new: {
    title: 'New Registrations',
    description: 'Members who recently registered and are awaiting MID assignment.',
    empty: 'No new registrations found.',
  },
  pending: {
    title: 'Pending MID',
    description: 'Registrations awaiting Membership ID assignment.',
    empty: 'No pending MID registrations found.',
  },
}

function amountLabel(value: unknown): string {
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount <= 0) return String(value ?? '—')
  return formatINR(amount)
}

function columnList(kind: CrmListKind): string[] {
  switch (kind) {
    case 'new':
      return ['SL No', 'Amount', 'Full Name', 'Mobile', 'Intro By', 'Reg Date', 'Actions']
    case 'pending':
      return ['SL No', 'Full Name', 'Mobile', 'Amount', 'Introduced By', 'Reg Date', 'Actions']
    default:
      return ['SL No', 'MID', 'Full Name', 'Mobile', 'Intro By', 'Action']
  }
}

function columnWidths(kind: CrmListKind): string[] {
  switch (kind) {
    case 'new':
      return ['4.5rem', '7rem', '16rem', '10rem', '11rem', '8.5rem', '11rem']
    case 'pending':
      return ['4.5rem', '16rem', '10rem', '7rem', '11rem', '8.5rem', '11rem']
    default:
      return ['4.5rem', '6.5rem', '16rem', '10rem', '13rem', '11rem']
  }
}

export function MemberListPage({ kind }: MemberListPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [contactFilter, setContactFilter] = useState<'all' | 'with-mobile' | 'without-mobile'>(
    'all',
  )
  const deferredQuery = useDeferredValue(query)
  const superAdmin = isCrmSuperAdmin(getCrmSession())
  const meta = LIST_META[kind]

  const { data, error, reload } = useLoader<CrmMember[]>(
    () => fetchCrmMemberList(kind),
    kind,
  )

  const rows = useMemo(() => {
    const list = data ?? []
    const term = deferredQuery.trim().toLowerCase()
    return list.filter((member) => {
      const mobile = String(member.user_mobile_number ?? '').trim()
      if (contactFilter === 'with-mobile' && !mobile) return false
      if (contactFilter === 'without-mobile' && mobile) return false
      if (!term) return true
      return [
        member.name,
        member.user_mobile_number,
        member.user_mid,
        member.f_mintroby,
        member.email,
        member.user_mid ? `MID ${member.user_mid}` : '',
        member.reg_date ? formatDate(String(member.reg_date)) : '',
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    })
  }, [data, deferredQuery, contactFilter])

  const hasFilters = Boolean(query.trim()) || contactFilter !== 'all'

  function goView(member: CrmMember) {
    if (!member.id) return
    navigate(buildRoutePath(ROUTES.crmMemberView, { id: String(member.id) }), {
      state: { from: location.pathname },
    })
  }

  function goEdit(member: CrmMember) {
    if (!member.id) return
    navigate(buildRoutePath(ROUTES.crmMemberEdit, { id: String(member.id) }), {
      state: { from: location.pathname },
    })
  }

  function goAssign(member: CrmMember) {
    if (!member.id) return
    navigate(buildRoutePath(ROUTES.crmAssignMid, { id: String(member.id) }), {
      state: { from: location.pathname },
    })
  }

  function goPrint(member: CrmMember) {
    if (!member.id) return
    navigate(buildRoutePath(ROUTES.crmMemberPrint, { id: String(member.id) }), {
      state: { from: location.pathname },
    })
  }

  const canAssignNew = superAdmin && kind === 'new'
  const canPrint = superAdmin && kind !== 'pending'
  const canEdit = kind !== 'pending'

  function renderActions(member: CrmMember, compact = false) {
    const iconButtonClass = compact ? 'px-2.5' : 'h-8! w-8! p-0!'
    return (
      <div
        className={
          compact
            ? 'flex grow flex-wrap items-center gap-1.5 [&>*]:grow'
            : 'flex items-center justify-end gap-1'
        }
      >
        {canAssignNew ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => goAssign(member)}
            aria-label={`Assign MID to ${member.name ?? 'member'}`}
            title="Assign MID"
            className={`${iconButtonClass} text-brand-700`}
          >
            <KeyRound className="size-4" />
            {compact ? 'Assign MID' : null}
          </Button>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => goView(member)}
          aria-label={`View ${member.name ?? 'member'}`}
          title="View"
          className={iconButtonClass}
        >
          <Eye className="size-4" />
          {compact ? 'View' : null}
        </Button>
        {canEdit ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => goEdit(member)}
            aria-label={`Edit ${member.name ?? 'member'}`}
            title="Edit"
            className={iconButtonClass}
          >
            <Pencil className="size-4" />
            {compact ? 'Edit' : null}
          </Button>
        ) : null}
        {kind === 'pending' ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => goAssign(member)}
            aria-label={`Assign MID to ${member.name ?? 'member'}`}
            title="Assign MID"
            className={`${iconButtonClass} text-brand-700`}
          >
            <Pencil className="size-4" />
            {compact ? 'Assign MID' : null}
          </Button>
        ) : null}
        {canPrint ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => goPrint(member)}
            aria-label={`Print ${member.name ?? 'member'}`}
            title="Print"
            className={iconButtonClass}
          >
            <Printer className="size-4" />
            {compact ? 'Print' : null}
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <div>
      <CrmPageHeader
        title={meta.title}
        description={meta.description}
        actions={
          <Button variant="outline" size="sm" onClick={reload}>
            <RefreshCw className="size-3.5" /> Refresh
          </Button>
        }
      />

      {error ? (
        <PageError
          message={`Could not load ${meta.title.toLowerCase()}. Please try again.`}
          onRetry={reload}
        />
      ) : data === null ? (
        <CrmTableSkeleton
          rows={8}
          columns={8}
          label={`Loading ${meta.title.toLowerCase()}...`}
        />
      ) : (
        <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-soft sm:p-5">
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-black/[0.05] bg-[#faf9f7] p-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-md">
              <span className="sr-only">Search {meta.title}</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-500" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, mobile, MID..."
                className="bg-white pl-9"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="w-full sm:w-48">
                <span className="sr-only">Filter {meta.title}</span>
                <Select
                  value={contactFilter}
                  onChange={(event) =>
                    setContactFilter(
                      event.target.value as 'all' | 'with-mobile' | 'without-mobile',
                    )
                  }
                  className="[&>div]:w-full [&>div]:min-w-0 [&>div]:flex-row [&>div]:items-center"
                >
                  <option value="all">All members</option>
                  <option value="with-mobile">With mobile number</option>
                  <option value="without-mobile">Without mobile number</option>
                </Select>
              </label>
              {hasFilters ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setQuery('')
                    setContactFilter('all')
                  }}
                >
                  <X className="size-3.5" /> Clear
                </Button>
              ) : null}
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-xs font-semibold text-stone-600">
                <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                {rows.length} {rows.length === 1 ? 'record' : 'records'}
                {hasFilters ? ' matched' : ''}
              </span>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center">
              <p className="text-sm font-semibold text-stone-600">
                {hasFilters ? 'No records match your search or filter.' : meta.empty}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[980px] table-fixed text-left text-sm">
                  <colgroup>
                    {columnWidths(kind).map((width, index) => (
                      <col key={index} style={{ width }} />
                    ))}
                  </colgroup>
                  <thead>
                    <tr className="border-b border-black/[0.06] bg-[#faf9f7] text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                      {columnList(kind).map((column) => (
                        <th
                          key={column}
                          className={
                            column === 'Actions' || column === 'Action'
                              ? 'rounded-r-xl px-4 py-3 text-right'
                              : 'px-4 py-3 first:rounded-l-xl'
                          }
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((member, index) => (
                      <tr
                        key={`${member.id ?? index}-${index}`}
                        className="border-b border-black/[0.04] transition last:border-0 hover:bg-[#faf9f7]"
                      >
                        <td className="px-4 py-3 text-xs font-semibold text-stone-500">
                          {index + 1}
                        </td>
                        {kind === 'life' || kind === 'patron' ? (
                          <td className="px-4 py-3">
                            <span className="inline-flex rounded-lg bg-brand-50 px-2 py-1 text-xs font-bold text-brand-800">
                              {member.user_mid || '—'}
                            </span>
                          </td>
                        ) : null}
                        {kind === 'new' ? (
                          <td className="px-4 py-3 font-semibold text-stone-600">
                            {amountLabel(member.priceaga)}
                          </td>
                        ) : null}
                        <td className="px-4 py-3">
                          <span className="block truncate font-semibold text-stone-900">
                            {member.name || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-stone-600">
                          {member.user_mobile_number || '—'}
                        </td>
                        {kind === 'pending' ? (
                          <td className="px-4 py-3 font-semibold text-stone-600">
                            {amountLabel(member.priceaga)}
                          </td>
                        ) : null}
                        <td className="truncate px-4 py-3 text-stone-600">
                          {member.f_mintroby || '—'}
                        </td>
                        {kind === 'new' || kind === 'pending' ? (
                          <td className="px-4 py-3 text-stone-600">
                            {member.reg_date ? formatDate(String(member.reg_date)) : '—'}
                          </td>
                        ) : null}
                        <td className="px-4 py-3">{renderActions(member)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                {rows.map((member, index) => (
                  <article
                    key={`${member.id ?? index}-m`}
                    className="rounded-2xl border border-black/[0.06] bg-[#faf9f7] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                          #{index + 1} {member.user_mid ? `• MID ${member.user_mid}` : ''}
                        </p>
                        <h2 className="mt-1 break-words font-display text-lg font-semibold text-stone-900">
                          {member.name || '—'}
                        </h2>
                      </div>
                      {(kind === 'new' || kind === 'pending') && member.priceaga ? (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800">
                          {amountLabel(member.priceaga)}
                        </span>
                      ) : null}
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs [&_dd]:min-w-0 [&_dd]:break-words">
                      <div>
                        <dt className="font-bold uppercase tracking-wide text-stone-500">Mobile</dt>
                        <dd className="mt-0.5 text-stone-900">{member.user_mobile_number || '—'}</dd>
                      </div>
                      <div>
                        <dt className="font-bold uppercase tracking-wide text-stone-500">Intro By</dt>
                        <dd className="mt-0.5 text-stone-900">{member.f_mintroby || '—'}</dd>
                      </div>
                      {kind === 'new' || kind === 'pending' ? (
                        <div>
                          <dt className="font-bold uppercase tracking-wide text-stone-500">Reg Date</dt>
                          <dd className="mt-0.5 text-stone-900">
                            {member.reg_date ? formatDate(String(member.reg_date)) : '—'}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-black/[0.06] pt-3">
                      {renderActions(member, true)}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
