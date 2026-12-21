import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button } from '@/components/ui'
import { API_CONFIG, EDIT_DONATE_BLOOD_OPTIONS, ROUTES, buildRoutePath } from '@/constants'
import { ApiError } from '@/lib/http-client'
import {
  fetchCrmGotras,
  fetchCrmMemberView,
  fetchCrmStates,
  normalizeMemberForForm,
  updateCrmMember,
  validateMemberEditDraft,
} from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmFormSkeleton } from '../components/skeletons'
import { MemberForm } from '../components/MemberForm'
import { apiAssetUrl, useFilePreview } from '../components/useFilePreview'
import type { CrmFiles, CrmMember, MemberFieldErrors } from '../types'

export function MemberEditPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const [member, setMember] = useState<CrmMember | null>(null)
  const [gotras, setGotras] = useState<string[]>([])
  const [states, setStates] = useState<string[]>([])
  const [files, setFiles] = useState<CrmFiles>({ profileImage: null, documentProof: null })
  const [errors, setErrors] = useState<MemberFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const profileFilePreview = useFilePreview(files.profileImage)
  const documentFilePreview = useFilePreview(files.documentProof)

  useEffect(() => {
    let active = true
    setLoadError(false)
    setMember(null)
    Promise.all([fetchCrmMemberView(id), fetchCrmGotras(), fetchCrmStates()])
      .then(([view, gotraList, stateList]) => {
        if (!active) return
        setMember(normalizeMemberForForm(view.member ?? {}))
        setGotras(gotraList)
        setStates(stateList)
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
    return () => {
      active = false
    }
  }, [id, attempt])

  if (loadError) {
    return (
      <PageError
        message="Could not load member details. Please try again."
        onRetry={() => setAttempt((value) => value + 1)}
      />
    )
  }
  if (!member) {
    return (
      <CrmFormSkeleton
        withHeader
        withActions
        withMedia
        label="Loading member details..."
      />
    )
  }

  const imagePreview =
    profileFilePreview ?? apiAssetUrl(API_CONFIG.memberImagesUrl, member.agrawal_image)
  const docPreview =
    documentFilePreview ?? apiAssetUrl(API_CONFIG.documentImagesUrl, member.user_proof_doc)

  function handleChange(name: string, value: string) {
    setMember((previous) => (previous ? { ...previous, [name]: value } : previous))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
    setFormError(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!member) return
    const nextErrors = validateMemberEditDraft(member)
    setErrors(nextErrors)
    const firstError = Object.values(nextErrors)[0]
    if (firstError) {
      setFormError(firstError)
      return
    }
    setSaving(true)
    setFormError(null)
    try {
      await updateCrmMember(id, member, files)
      navigate(from ?? buildRoutePath(ROUTES.crmMemberView, { id }), {
        replace: true,
        state: { from },
      })
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Update failed. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <CrmPageHeader
        title="Edit Member"
        description={`Update member information${member.user_mid ? ` • MID ${member.user_mid}` : ''}`}
        backTo={from ?? buildRoutePath(ROUTES.crmMemberView, { id })}
        backLabel="Back"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="size-3.5" /> Back
            </Button>
            <Button type="submit" form="member-edit-form" size="sm" disabled={saving}>
              <Save className="size-3.5" /> {saving ? 'Saving...' : 'Update All'}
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

      <form id="member-edit-form" onSubmit={handleSubmit} noValidate>
        <MemberForm
          value={member}
          errors={errors}
          gotras={gotras}
          states={states}
          files={files}
          imagePreviewUrl={imagePreview}
          docPreviewUrl={docPreview}
          showMid
          donateBloodOptions={EDIT_DONATE_BLOOD_OPTIONS}
          onChange={handleChange}
          onProfileImageChange={(file) =>
            setFiles((previous) => ({ ...previous, profileImage: file }))
          }
          onDocumentChange={(file) =>
            setFiles((previous) => ({ ...previous, documentProof: file }))
          }
        />
        <div className="mt-6 flex flex-col-reverse gap-3 [&>*]:w-full sm:flex-row sm:justify-end sm:[&>*]:w-auto">
          <Button variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            <Save className="size-4" /> {saving ? 'Saving...' : 'Update All'}
          </Button>
        </div>
      </form>
    </div>
  )
}
