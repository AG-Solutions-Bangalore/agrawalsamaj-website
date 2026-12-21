import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { PageError } from '@/components/common'
import { Badge, Button, Card, ConfirmDialog, Field, Input, Select, Textarea } from '@/components/ui'
import { Switch } from '@/components/ui/liquid-glass/controls/Switch'
import { ROUTES } from '@/constants'
import { ApiError } from '@/lib/http-client'
import { useLoader } from '@/lib/use-loader'
import {
  createFaq,
  deleteFaqSub,
  fetchFaqById,
  fetchPageTwoOptions,
  updateFaq,
} from '../api/content.api'
import { getCrmSession, isCrmSuperAdmin } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmFormSkeleton } from '../components/skeletons'
import type { CrmFaqFormValues, CrmFaqGroup, CrmFaqSubFormValues } from '../types'

function emptySub(index: number, faqFor = ''): CrmFaqSubFormValues {
  return {
    faq_sort: String(index),
    faq_for: faqFor,
    faq_heading: '',
    faq_que: '',
    faq_ans: '',
    faq_status: 'Active',
  }
}

function normalizeStatus(status: unknown): string {
  const value = String(status ?? '').toLowerCase()
  return value === '0' || value === 'inactive' ? 'Inactive' : 'Active'
}

function faqToForm(group: CrmFaqGroup): CrmFaqFormValues {
  const parentFor = String(group.faq_for ?? '')
  const rawSubs = Array.isArray(group.subs) ? group.subs : []
  const subs: CrmFaqSubFormValues[] =
    rawSubs.length > 0
      ? rawSubs.map((sub, index) => ({
          id: sub.id,
          faq_sort: String(sub.faq_sort ?? index + 1),
          faq_for: String(sub.faq_for ?? parentFor),
          faq_heading: String(sub.faq_heading ?? ''),
          faq_que: String(sub.faq_que ?? ''),
          faq_ans: String(sub.faq_ans ?? ''),
          faq_status: normalizeStatus(sub.faq_status),
        }))
      : [emptySub(1, parentFor)]
  return {
    faq_for: parentFor,
    faq_status: normalizeStatus(group.faq_status),
    subs,
  }
}

/** Website group (including FAQ forms) is restricted to super admins (type 3). */
export function FaqFormPage() {
  if (!isCrmSuperAdmin(getCrmSession())) {
    return (
      <div>
        <CrmPageHeader title="FAQ" description="Manage website FAQs." />
        <Card className="p-6 text-sm text-stone-600 shadow-soft">
          Only a super admin can manage website content.
        </Card>
      </div>
    )
  }
  return <FaqFormContent />
}

function FaqFormContent() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState<CrmFaqFormValues>({
    faq_for: '',
    faq_status: 'Active',
    subs: [emptySub(1)],
  })
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEditing)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(null)

  const { data: pageTwoData } = useLoader(() => fetchPageTwoOptions(), 'content-page-two')
  const pages = useMemo(() => {
    const list = pageTwoData ?? []
    const current = form.faq_for
    if (current && !list.some((option) => option.value === current)) {
      return [...list, { value: current, label: current }]
    }
    return list
  }, [pageTwoData, form.faq_for])

  useEffect(() => {
    if (!isEditing || !id) return
    let active = true
    setFetching(true)
    setFetchError(null)
    fetchFaqById(id)
      .then((group) => {
        if (active) setForm(faqToForm(group))
      })
      .catch(() => {
        if (active) setFetchError('Could not load this FAQ group. Please try again.')
      })
      .finally(() => {
        if (active) setFetching(false)
      })
    return () => {
      active = false
    }
  }, [id, isEditing])

  function setFaqFor(value: string) {
    setForm((prev) => ({
      ...prev,
      faq_for: value,
      subs: prev.subs.map((sub) => ({ ...sub, faq_for: value })),
    }))
    setSubmitError(null)
  }

  function updateSub(index: number, field: keyof CrmFaqSubFormValues, value: string) {
    setForm((prev) => {
      const nextSubs = prev.subs.map((sub, subIndex) =>
        subIndex === index ? { ...sub, [field]: value } : sub,
      )
      return { ...prev, subs: nextSubs }
    })
    setSubmitError(null)
  }

  function addSub() {
    setForm((prev) => ({
      ...prev,
      subs: [...prev.subs, emptySub(prev.subs.length + 1, prev.faq_for)],
    }))
  }

  function renumber(subs: CrmFaqSubFormValues[]): CrmFaqSubFormValues[] {
    return subs.map((sub, index) => ({ ...sub, faq_sort: String(index + 1) }))
  }

  async function confirmRemoveSub() {
    if (pendingDeleteIndex === null) return
    const index = pendingDeleteIndex
    setPendingDeleteIndex(null)
    const target = form.subs[index]
    if (!target) return

    if (form.subs.length <= 1) {
      setSubmitError('A FAQ topic must have at least one question.')
      return
    }

    if (target.id) {
      setLoading(true)
      try {
        await deleteFaqSub(target.id)
      } catch (error) {
        setSubmitError(
          error instanceof ApiError ? error.message : 'Failed to delete question from server.',
        )
        setLoading(false)
        return
      }
      setLoading(false)
    }
    setForm((prev) => ({
      ...prev,
      subs: renumber(prev.subs.filter((_, subIndex) => subIndex !== index)),
    }))
  }

  function validate(): string | null {
    if (!form.faq_for.trim()) return 'Please select a target page for this FAQ topic.'
    const invalid = form.subs.find((sub) => !sub.faq_que.trim() || !sub.faq_ans.trim())
    if (invalid) return 'Please fill in both Question and Answer for all entries.'
    return null
  }

  async function handleSubmit() {
    const problem = validate()
    if (problem) {
      setSubmitError(problem)
      return
    }
    setLoading(true)
    setSubmitError(null)
    try {
      if (isEditing && id) {
        await updateFaq(id, form)
      } else {
        await createFaq(form)
      }
      navigate(ROUTES.crmWebsiteFaq)
    } catch (error) {
      setSubmitError(
        error instanceof ApiError ? error.message : 'Could not save the FAQ group. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  function loadFaq(idValue: string) {
    setFetchError(null)
    setFetching(true)
    fetchFaqById(idValue)
      .then((group) => setForm(faqToForm(group)))
      .catch(() => setFetchError('Could not load this FAQ group. Please try again.'))
      .finally(() => setFetching(false))
  }

  if (fetching) {
    return <CrmFormSkeleton withHeader withActions label="Loading FAQ details..." />
  }
  if (fetchError) {
    return <PageError message={fetchError} onRetry={() => id && loadFaq(id)} />
  }

  const pendingSub = pendingDeleteIndex !== null ? form.subs[pendingDeleteIndex] : null

  return (
    <div>
      <CrmPageHeader
        title={isEditing ? 'Edit FAQ Topic' : 'New FAQ Topic'}
        description={
          isEditing
            ? 'Update the target page, status and questions for this FAQ group.'
            : 'Group related questions and answers under a website target page.'
        }
        backTo={ROUTES.crmWebsiteFaq}
        backLabel="Back to FAQ"
        actions={
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:[&>*]:grow">
            <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.crmWebsiteFaq)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSubmit} disabled={loading}>
              {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              {loading ? 'Saving...' : isEditing ? 'Update FAQ Group' : 'Save FAQ Group'}
            </Button>
          </div>
        }
      />

      {submitError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {submitError}
        </p>
      ) : null}

      <Card className="p-5 shadow-card sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Target Page / Category" required>
            <Select
              id="faq_for"
              value={form.faq_for}
              onChange={(event) => setFaqFor(event.target.value)}
            >
              <option value="">Select target page</option>
              {pages.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          {isEditing ? (
            <Field label="Topic Status" compact>
              <div className="flex min-h-12 items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#faf9f7] px-4">
                <Switch
                  checked={form.faq_status === 'Active'}
                  onChange={(checked) =>
                    setForm((prev) => ({ ...prev, faq_status: checked ? 'Active' : 'Inactive' }))
                  }
                  label=""
                  size="sm"
                  color="#8e1b2e"
                />
                <span
                  className={`text-xs font-semibold ${
                    form.faq_status === 'Active' ? 'text-emerald-700' : 'text-stone-500'
                  }`}
                >
                  {form.faq_status === 'Active' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </Field>
          ) : null}
        </div>
      </Card>

      <Card className="mt-5 p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-stone-900">Questions &amp; Answers</h2>
            <p className="text-xs text-stone-500">Define question and answer pairs belonging to this topic.</p>
          </div>
          <Button variant="outline" size="sm" onClick={addSub} className="w-full sm:w-auto">
            <Plus className="size-3.5" /> Add Question
          </Button>
        </div>

        <div className="mt-4 space-y-4">
          {form.subs.map((sub, index) => (
            <div
              key={sub.id ?? index}
              className="rounded-xl border border-black/[0.06] bg-[#faf9f7] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
                <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-brand-900">
                  <Badge tone="gold">Q{index + 1}</Badge>
                  Question #{index + 1}
                </span>
                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={sub.faq_status === 'Active'}
                        onChange={(checked) =>
                          updateSub(index, 'faq_status', checked ? 'Active' : 'Inactive')
                        }
                        label=""
                        size="sm"
                        color="#8e1b2e"
                      />
                      <span
                        className={`text-[11px] font-semibold ${
                          sub.faq_status === 'Active' ? 'text-emerald-700' : 'text-stone-500'
                        }`}
                      >
                        {sub.faq_status === 'Active' ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setPendingDeleteIndex(index)}
                    disabled={form.subs.length <= 1 || loading}
                    title={
                      form.subs.length <= 1
                        ? 'At least one question is required'
                        : 'Delete this question'
                    }
                    aria-label={`Delete question ${index + 1}`}
                    className="grid size-8 place-items-center rounded-lg text-stone-600 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-4">
                <Field label="Optional Subsection Heading" compact>
                  <Input
                    value={sub.faq_heading}
                    onChange={(event) => updateSub(index, 'faq_heading', event.target.value)}
                    placeholder="e.g. Orders & Shipping"
                  />
                </Field>
                <Field label="Question" required compact>
                  <Input
                    value={sub.faq_que}
                    onChange={(event) => updateSub(index, 'faq_que', event.target.value)}
                    placeholder="Enter the question"
                  />
                </Field>
                <Field label="Answer" required compact>
                  <Textarea
                    value={sub.faq_ans}
                    onChange={(event) => updateSub(index, 'faq_ans', event.target.value)}
                    placeholder="Enter the detailed answer..."
                    rows={3}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addSub}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-900/20 py-3 text-xs font-semibold text-stone-600 transition hover:border-gold-500 hover:text-brand-900"
        >
          <Plus className="size-4" /> Add Another Question
        </button>
      </Card>

      <ConfirmDialog
        open={pendingDeleteIndex !== null}
        title="Delete question?"
        message={
          pendingSub?.id
            ? 'This will permanently delete this question from the server.'
            : 'This will remove this question from the form.'
        }
        confirmLabel="Delete"
        onConfirm={confirmRemoveSub}
        onClose={() => setPendingDeleteIndex(null)}
      />
    </div>
  )
}
