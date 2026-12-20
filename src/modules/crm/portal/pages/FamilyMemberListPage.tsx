import { useLocation, useNavigate } from 'react-router-dom'
import { Pencil, Plus, RefreshCw } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, ButtonLink } from '@/components/ui'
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
  const { data, error, reload } = useLoader<CrmFamilyMember[]>(
    fetchCrmFamilyMembers,
    'family-members',
  )

  const rows = data ?? []

  return (
    <div>
      <CrmPageHeader
        title="Family Members"
        description="Family members linked to your membership."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="size-3.5" /> Refresh
            </Button>
            <ButtonLink to={ROUTES.crmFamilyMemberNew} size="sm">
              <Plus className="size-3.5" /> Add Family Member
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
          columns={7}
          showSearch={false}
          label="Loading family members..."
        />
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-900/15 bg-white px-4 py-14 text-center shadow-soft">
          <p className="text-sm font-semibold text-ink-soft">
            No family members added yet.
          </p>
          <ButtonLink to={ROUTES.crmFamilyMemberNew} size="sm" className="mt-4">
            <Plus className="size-3.5" /> Add Family Member
          </ButtonLink>
        </div>
      ) : (
        <div className="rounded-2xl border border-brand-900/10 bg-white p-4 shadow-soft sm:p-5">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-900/10 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  <th className="px-3 py-3">SL No</th>
                  <th className="px-3 py-3">Member Name</th>
                  <th className="px-3 py-3">Relation</th>
                  <th className="px-3 py-3">Gender</th>
                  <th className="px-3 py-3">DOB</th>
                  <th className="px-3 py-3">Qualification</th>
                  <th className="px-3 py-3">Occupation</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((member, index) => (
                  <tr key={member.id ?? index} className="border-b border-brand-900/5 last:border-0">
                    <td className="px-3 py-3 text-ink-soft">{index + 1}</td>
                    <td className="px-3 py-3 font-semibold text-ink">
                      {member.family_member_name || '—'}
                    </td>
                    <td className="px-3 py-3 text-ink-soft">{member.family_member_relation || '—'}</td>
                    <td className="px-3 py-3 text-ink-soft">{member.family_member_gender || '—'}</td>
                    <td className="px-3 py-3 text-ink-soft">
                      {member.family_member_dob ? formatDate(String(member.family_member_dob)) : '—'}
                    </td>
                    <td className="px-3 py-3 text-ink-soft">
                      {member.family_member_qualification || '—'}
                    </td>
                    <td className="px-3 py-3 text-ink-soft">
                      {member.family_member_occupation || '—'}
                    </td>
                    <td className="px-3 py-3">
                      {member.id ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate(buildRoutePath(ROUTES.crmFamilyMemberEdit, { id: String(member.id) }), {
                              state: { from: location.pathname },
                            })
                          }
                        >
                          <Pencil className="size-3.5" /> Edit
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
                className="rounded-2xl border border-brand-900/10 bg-cream-50/60 p-4"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  #{index + 1} • {member.family_member_relation || 'Family member'}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-brand-900">
                  {member.family_member_name || '—'}
                </h2>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-muted">Gender</dt>
                    <dd className="mt-0.5 text-ink">{member.family_member_gender || '—'}</dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-muted">DOB</dt>
                    <dd className="mt-0.5 text-ink">
                      {member.family_member_dob ? formatDate(String(member.family_member_dob)) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-muted">Qualification</dt>
                    <dd className="mt-0.5 text-ink">
                      {member.family_member_qualification || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-wide text-muted">Occupation</dt>
                    <dd className="mt-0.5 text-ink">{member.family_member_occupation || '—'}</dd>
                  </div>
                </dl>
                {member.id ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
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
