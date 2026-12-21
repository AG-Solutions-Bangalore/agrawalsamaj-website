import { useDeferredValue, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Pencil, Plus, RefreshCw, Search, X } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, ButtonLink, Input } from '@/components/ui'
import { ROUTES, buildRoutePath } from '@/constants'
import { formatDate } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import { fetchCrmFamilyMembers } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmTableSkeleton } from '../components/skeletons'
import type { CrmFamilyMember } from '../types'

export function FamilyMemberListPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const { data, error, reload } = useLoader<CrmFamilyMember[]>(
    fetchCrmFamilyMembers,
    'family-members',
  )

  const allRows = data ?? []
  const rows = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase()
    if (!term) return allRows
    return allRows.filter((member) =>
      [
        member.family_member_name,
        member.family_member_gender,
        member.family_member_dob,
        member.family_member_relation,
        member.family_member_qualification,
        member.family_member_occupation,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    )
  }, [allRows, deferredQuery])

  return (
    <div>
      <CrmPageHeader
        title="Family Members"
        description="Manage your family member details and relations."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="size-3.5" /> Refresh
            </Button>
            <ButtonLink to={ROUTES.crmFamilyMemberNew} size="sm">
              <Plus className="size-3.5" /> Add Member
            </ButtonLink>
          </>
        }
      />

      {error ? (
        <PageError
          message="Could not load family members. Please try again."
          onRetry={reload}
        />
      ) : data === null ? (
        <CrmTableSkeleton
          rows={6}
          columns={8}
          showSearch={false}
          label="Loading family members..."
        />
      ) : allRows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center shadow-soft">
          <p className="text-sm font-semibold text-stone-600">
            No family members added yet.
          </p>
          <ButtonLink to={ROUTES.crmFamilyMemberNew} size="sm" className="mt-4">
            <Plus className="size-3.5" /> Add Member
          </ButtonLink>
        </div>
      ) : (
        <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-soft sm:p-5">
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-black/[0.05] bg-[#faf9f7] p-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-md">
              <span className="sr-only">Search family members</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-500" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search family members..."
                className="bg-white pl-9"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {query.trim() ? (
                <Button variant="ghost" size="sm" onClick={() => setQuery('')}>
                  <X className="size-3.5" /> Clear
                </Button>
              ) : null}
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-xs font-semibold text-stone-600">
                <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                {rows.length} {rows.length === 1 ? 'record' : 'records'}
                {query.trim() ? ' matched' : ''}
              </span>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center">
              <p className="text-sm font-semibold text-stone-600">
                No family members match your search.
              </p>
            </div>
          ) : null}

          <div className={rows.length === 0 ? 'hidden' : 'hidden overflow-x-auto md:block'}>
            <table className="w-full min-w-[860px] table-fixed text-left text-sm">
              <colgroup>
                <col style={{ width: '4.5rem' }} />
                <col style={{ width: 'auto' }} />
                <col style={{ width: '7rem' }} />
                <col style={{ width: '7.5rem' }} />
                <col style={{ width: '8rem' }} />
                <col style={{ width: '10rem' }} />
                <col style={{ width: '10rem' }} />
                <col style={{ width: '6rem' }} />
              </colgroup>
              <thead>
                <tr className="border-b border-black/[0.06] bg-[#faf9f7] text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  <th className="rounded-l-xl px-4 py-3">SL No</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Gender</th>
                  <th className="px-4 py-3">Dob</th>
                  <th className="px-4 py-3">Relation</th>
                  <th className="px-4 py-3">Qualification</th>
                  <th className="px-4 py-3">Occupation</th>
                  <th className="rounded-r-xl px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((member, index) => (
                  <tr
                    key={member.id ?? index}
                    className="border-b border-black/[0.04] transition last:border-0 hover:bg-[#faf9f7]"
                  >
                    <td className="px-4 py-3 text-xs font-semibold text-stone-500">
                      {index + 1}
                    </td>
                    <td className="truncate px-4 py-3 font-semibold text-stone-900">
                      {member.family_member_name || '—'}
                    </td>
                    <td className="px-4 py-3 text-stone-600">{member.family_member_gender || '—'}</td>
                    <td className="px-4 py-3 text-stone-600">
                      {member.family_member_dob ? formatDate(String(member.family_member_dob)) : '—'}
                    </td>
                    <td className="px-4 py-3 text-stone-600">{member.family_member_relation || '—'}</td>
                    <td className="truncate px-4 py-3 text-stone-600">
                      {member.family_member_qualification || '—'}
                    </td>
                    <td className="truncate px-4 py-3 text-stone-600">
                      {member.family_member_occupation || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {member.id ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit ${member.family_member_name ?? 'family member'}`}
                          title="Edit"
                          onClick={() =>
                            navigate(buildRoutePath(ROUTES.crmFamilyMemberEdit, { id: String(member.id) }), {
                              state: { from: location.pathname },
                            })
                          }
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {rows.map((member, index) => (
              <article
                key={`${member.id ?? index}-m`}
                className="rounded-2xl border border-black/[0.06] bg-[#faf9f7] p-4"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  #{index + 1} • {member.family_member_relation || 'Family member'}
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-stone-900">
                  {member.family_member_name || '—'}
                </h2>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs [&_dd]:min-w-0 [&_dd]:break-words">
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-stone-500">Gender</dt>
                    <dd className="mt-0.5 text-stone-900">{member.family_member_gender || '—'}</dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-stone-500">Dob</dt>
                    <dd className="mt-0.5 text-stone-900">
                      {member.family_member_dob ? formatDate(String(member.family_member_dob)) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-stone-500">Relation</dt>
                    <dd className="mt-0.5 text-stone-900">
                      {member.family_member_relation || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-stone-500">Qualification</dt>
                    <dd className="mt-0.5 text-stone-900">
                      {member.family_member_qualification || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-stone-500">Occupation</dt>
                    <dd className="mt-0.5 text-stone-900">{member.family_member_occupation || '—'}</dd>
                  </div>
                </dl>
                {member.id ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 w-full"
                    onClick={() =>
                      navigate(buildRoutePath(ROUTES.crmFamilyMemberEdit, { id: String(member.id) }), {
                        state: { from: location.pathname },
                      })
                    }
                  >
                    <Pencil className="size-3.5" /> Edit
                  </Button>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
