import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, Field, Input, Select } from '@/components/ui'
import { GENDER_OPTIONS, ROUTES } from '@/constants'
import { ApiError } from '@/lib/http-client'
import { toDateInputValue } from '@/lib/utils'
import {
  hasErrors,
  validateDateRule,
  validateTextRule,
} from '@/lib/validation'
import {
  createCrmFamilyMembers,
  fetchCrmFamilyMember,
  updateCrmFamilyMember,
} from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmFormSkeleton } from '../components/skeletons'
import type { CrmFamilyMember, FamilyMemberDraft } from '../types'

interface FamilyMemberFormPageProps {
  mode: 'create' | 'edit'
}

type RowErrors = Partial<Record<keyof FamilyMemberDraft, string>>

function emptyFamilyMember(): FamilyMemberDraft {
  return {
    family_member_name: '',
    family_member_relation: '',
    family_member_gender: '',
    family_member_dob: '',
    family_member_qualification: '',
    family_member_occupation: '',
  }
}

function toDraft(member: CrmFamilyMember): FamilyMemberDraft {
  return {
    family_member_name: String(member.family_member_name ?? ''),
    family_member_relation: String(member.family_member_relation ?? ''),
    family_member_gender: String(member.family_member_gender ?? ''),
    family_member_dob: toDateInputValue(member.family_member_dob),
    family_member_qualification: String(member.family_member_qualification ?? ''),
    family_member_occupation: String(member.family_member_occupation ?? ''),
  }
}

function validateRows(rows: FamilyMemberDraft[]): RowErrors[] {
  return rows.map((row) => {
    const errors: RowErrors = {}
    const nameError = validateTextRule(row.family_member_name, {
      label: 'Member name',
    })
    if (nameError) errors.family_member_name = nameError

    const relationError = validateTextRule(row.family_member_relation, {
      label: 'Relation',
    })
    if (relationError) errors.family_member_relation = relationError

    const genderError = validateTextRule(row.family_member_gender, {
      label: 'Gender',
    })
    if (genderError) errors.family_member_gender = genderError

    const dobError = validateDateRule(row.family_member_dob, {
      label: 'DOB',
      allowFuture: true,
    })
    if (dobError) errors.family_member_dob = dobError
    return errors
  })
}

export function FamilyMemberFormPage({ mode }: FamilyMemberFormPageProps) {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? ROUTES.crmFamilyMembers

  const [rows, setRows] = useState<FamilyMemberDraft[]>([emptyFamilyMember()])
  // Reference `EditFamilyMember.jsx` PUTs the whole fetched record back, so
  // keep any extra API fields (owner id, timestamps, ...) intact on save.
  const [original, setOriginal] = useState<CrmFamilyMember | null>(null)
  const [errors, setErrors] = useState<RowErrors[]>([])
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(mode === 'edit')
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (mode !== 'edit') return
    let active = true
    setLoading(true)
    setLoadError(false)
    fetchCrmFamilyMember(id)
      .then((member) => {
        if (!active) return
        setOriginal(member)
        setRows([toDraft(member)])
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [mode, id, attempt])

  if (mode === 'edit' && loadError) {
    return (
      <PageError
        message="Could not load family member details. Please try again."
        onRetry={() => setAttempt((value) => value + 1)}
      />
    )
  }
  if (mode === 'edit' && loading) {
    return (
      <CrmFormSkeleton
        withHeader
        withActions
        sections={1}
        fieldsPerSection={4}
        label="Loading family member..."
      />
    )
  }

  function updateRow(index: number, field: keyof FamilyMemberDraft, value: string) {
    setRows((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    )
    setErrors((previous) =>
      previous.map((rowErrors, rowIndex) => {
        if (rowIndex !== index || !rowErrors[field]) return rowErrors
        const next = { ...rowErrors }
        delete next[field]
        return next
      }),
    )
    setFormError(null)
  }

  function addRow() {
    setRows((previous) => [...previous, emptyFamilyMember()])
  }

  function removeRow(index: number) {
    if (rows.length === 1) {
      setFormError('At least one member is required')
      return
    }
    setRows((previous) => previous.filter((_, rowIndex) => rowIndex !== index))
    setErrors((previous) => previous.filter((_, rowIndex) => rowIndex !== index))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateRows(rows)
    setErrors(nextErrors)
    if (nextErrors.some((rowErrors) => hasErrors(rowErrors))) {
      setFormError('Please fill the required family member details.')
      return
    }
    setSaving(true)
    setFormError(null)
    try {
      if (mode === 'edit') {
        await updateCrmFamilyMember(id, { ...(original ?? {}), ...rows[0] })
      } else {
        await createCrmFamilyMembers(rows)
      }
      navigate(from, { replace: true })
    } catch (error) {
      setFormError(
        error instanceof ApiError ? error.message : 'An error occurred during submission',
      )
    } finally {
      setSaving(false)
    }
  }

  const isEdit = mode === 'edit'

  return (
    <div>
      <CrmPageHeader
        title={isEdit ? 'Update Family Member Details' : 'Add Family Member Details'}
        description={
          isEdit
            ? 'Edit the details of this family member.'
            : 'Add one or multiple family members to your profile.'
        }
        backTo={from}
        backLabel="Back to family members"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="size-3.5" /> Back
            </Button>
            <Button type="submit" form="family-member-form" size="sm" disabled={saving}>
              <Save className="size-3.5" /> {saving ? 'Saving...' : isEdit ? 'Update' : 'Save'}
            </Button>
          </>
        }
      />

      {formError ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {formError}
        </p>
      ) : null}

      <form id="family-member-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        {rows.map((row, index) => (
          <section
            key={index}
            className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-stone-900">
                Member #{index + 1}
              </h2>
              {!isEdit && rows.length > 1 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeRow(index)}
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="size-3.5" /> Remove
                </Button>
              ) : null}
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Member Name" required error={errors[index]?.family_member_name}>
                <Input
                  value={row.family_member_name}
                  onChange={(event) =>
                    updateRow(index, 'family_member_name', event.target.value)
                  }
                  placeholder="Full Name"
                />
              </Field>
              <Field label="Relation" required error={errors[index]?.family_member_relation}>
                <Input
                  value={row.family_member_relation}
                  onChange={(event) =>
                    updateRow(index, 'family_member_relation', event.target.value)
                  }
                  placeholder="e.g. Spouse, Son"
                />
              </Field>
              <Field label="Gender" required error={errors[index]?.family_member_gender}>
                <Select
                  value={row.family_member_gender}
                  onChange={(event) =>
                    updateRow(index, 'family_member_gender', event.target.value)
                  }
                >
                  <option value="">Select Gender</option>
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="DOB" required error={errors[index]?.family_member_dob}>
                <Input
                  type="date"
                  value={row.family_member_dob}
                  onChange={(event) => updateRow(index, 'family_member_dob', event.target.value)}
                />
              </Field>
              <Field label="Qualification">
                <Input
                  value={row.family_member_qualification}
                  onChange={(event) =>
                    updateRow(index, 'family_member_qualification', event.target.value)
                  }
                  placeholder="e.g. Master's in IT"
                />
              </Field>
              <Field label="Occupation">
                <Input
                  value={row.family_member_occupation}
                  onChange={(event) =>
                    updateRow(index, 'family_member_occupation', event.target.value)
                  }
                  placeholder="e.g. Software Engineer"
                />
              </Field>
            </div>
          </section>
        ))}

        {!isEdit ? (
          <Button variant="outline" onClick={addRow} className="w-full sm:w-auto">
            <Plus className="size-4" /> Add Another Member
          </Button>
        ) : null}

        <div className="flex flex-col-reverse gap-3 [&>*]:w-full sm:flex-row sm:justify-end sm:[&>*]:w-auto">
          <Button variant="outline" onClick={() => navigate(from)}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            <Save className="size-4" /> {saving ? 'Saving...' : isEdit ? 'Update' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  )
}
