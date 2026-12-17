import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, KeyRound, Save } from 'lucide-react'
import { PageError, PageLoading } from '@/components/common'
import { Button, Card, Field, Input } from '@/components/ui'
import { ROUTES } from '@/constants'
import { ApiError } from '@/lib/http-client'
import { validateDigits } from '@/lib/validation'
import { formatINR } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import {
  assignCrmMid,
  fetchCrmMidData,
  getCrmSession,
  isCrmSuperAdmin,
} from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import type { CrmMidData } from '../types'

export function AssignMidPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const superAdmin = isCrmSuperAdmin(getCrmSession())

  const [userMid, setUserMid] = useState('')
  const [amountNum, setAmountNum] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data, error: loadError, reload } = useLoader<CrmMidData>(
    () => fetchCrmMidData(id),
    id,
  )

  if (!superAdmin) {
    return (
      <div>
        <CrmPageHeader
          title="Assign New MID"
          backTo={from ?? ROUTES.crmNewRegistrations}
          backLabel="Back"
        />
        <Card className="p-6 text-sm text-ink-soft shadow-soft">
          Only a super admin can assign a Membership ID.
        </Card>
      </div>
    )
  }

  if (loadError) {
    return (
      <PageError
        message="Could not load registration data. Please try again."
        onRetry={reload}
      />
    )
  }
  if (!data) return <PageLoading label="Loading registration..." />

  const member = data.member
  const amount = Number(member?.priceaga)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const midError = validateDigits(userMid, {
      length: 4,
      requiredMessage: 'New MID is required',
      lengthMessage: 'New MID must be 4 digits',
    })
    if (midError) {
      setError(midError)
      return
    }
    if (!amountNum.trim()) {
      setError('Transaction details are required')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await assignCrmMid(id, {
        user_mid: userMid,
        mtype: member?.member_type,
        amount_num: amountNum.trim(),
      })
      navigate(from ?? ROUTES.crmNewRegistrations, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'An error occurred during MID assignment')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <CrmPageHeader
        title="Assign New MID"
        description="Finalize registration by assigning a unique Membership ID."
        backTo={from ?? ROUTES.crmNewRegistrations}
        backLabel="Back to registrations"
      />

      <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Card className="p-5 shadow-card sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-800">
              <KeyRound className="size-4" />
            </span>
            <h2 className="font-display text-lg font-bold text-brand-900">Registration Summary</h2>
          </div>

          <dl className="grid gap-3 rounded-xl border border-brand-900/10 bg-cream-50/70 p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Full Name
              </dt>
              <dd className="mt-1 font-semibold text-ink">{member?.name || '—'}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Mobile No
              </dt>
              <dd className="mt-1 font-semibold text-ink">{member?.user_mobile_number || '—'}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Paid Amount
              </dt>
              <dd className="mt-1 font-semibold text-ink">
                {Number.isFinite(amount) && amount > 0
                  ? formatINR(amount)
                  : String(member?.priceaga ?? '—')}
              </dd>
            </div>
            <div className="sm:col-span-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Member Type
              </dt>
              <dd className="mt-1 font-semibold text-ink">{member?.member_type || '—'}</dd>
            </div>
          </dl>

          <form id="assign-mid-form" onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="New MID (4 Digits)"
                required
                error={
                  error && /MID/i.test(error)
                    ? error
                    : undefined
                }
              >
                <Input
                  id="user_mid"
                  name="user_mid"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="e.g. 1234"
                  value={userMid}
                  onChange={(event) => {
                    const value = event.target.value.replace(/\D/g, '')
                    setUserMid(value)
                    setError(null)
                  }}
                />
              </Field>
              <Field label="Transaction Details" required>
                <Input
                  id="amount_num"
                  name="amount_num"
                  placeholder="Ref / Chq / Cash No"
                  value={amountNum}
                  onChange={(event) => {
                    setAmountNum(event.target.value)
                    setError(null)
                  }}
                />
              </Field>
            </div>
            {error ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
              >
                {error}
              </p>
            ) : null}
          </form>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="outline" onClick={() => navigate(-1)}>
              <ArrowLeft className="size-3.5" /> Cancel
            </Button>
            <Button type="submit" form="assign-mid-form" disabled={saving}>
              <Save className="size-4" /> {saving ? 'Finishing...' : 'Assign & Activate'}
            </Button>
          </div>
        </Card>

        <aside className="h-fit rounded-2xl border border-gold-500/30 bg-cream-100/80 p-5 text-center shadow-soft">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-700">
            Suggested MID
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-brand-900">
            {data.suggestedMid}
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            Based on the latest Membership ID issued by the CRM.
          </p>
        </aside>
      </div>
    </div>
  )
}
