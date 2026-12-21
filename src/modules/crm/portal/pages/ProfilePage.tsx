import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button } from '@/components/ui'
import { API_CONFIG, ROUTES } from '@/constants'
import { ApiError } from '@/lib/http-client'
import {
  fetchCrmGotras,
  fetchCrmProfile,
  fetchCrmStates,
  normalizeMemberForForm,
  updateCrmProfile,
  validateMemberProfileDraft,
} from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmFormSkeleton } from '../components/skeletons'
import { MemberForm } from '../components/MemberForm'
import { apiAssetUrl, useFilePreview } from '../components/useFilePreview'
import type { CrmFiles, CrmMember, MemberFieldErrors } from '../types'

export function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<CrmMember | null>(null)
  const [gotras, setGotras] = useState<string[]>([])
  const [states, setStates] = useState<string[]>([])
  const [files, setFiles] = useState<CrmFiles>({ profileImage: null, documentProof: null })
  const [errors, setErrors] = useState<MemberFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const profileFilePreview = useFilePreview(files.profileImage)
  const documentFilePreview = useFilePreview(files.documentProof)

  useEffect(() => {
    let active = true
    setLoadError(false)
    setProfile(null)
    Promise.all([fetchCrmProfile(), fetchCrmGotras(), fetchCrmStates()])
      .then(([profileData, gotraList, stateList]) => {
        if (!active) return
        setProfile(normalizeMemberForForm(profileData ?? {}))
        setGotras(gotraList)
        setStates(stateList)
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
    return () => {
      active = false
    }
  }, [attempt])

  if (loadError) {
    return (
      <PageError
        message="Could not load your profile. Please try again."
        onRetry={() => setAttempt((value) => value + 1)}
      />
    )
  }
  if (!profile) {
    return <CrmFormSkeleton withHeader withActions withMedia label="Loading profile..." />
  }

  const imagePreview =
    profileFilePreview ?? apiAssetUrl(API_CONFIG.memberImagesUrl, profile.agrawal_image)
  const docPreview =
    documentFilePreview ?? apiAssetUrl(API_CONFIG.documentImagesUrl, profile.user_proof_doc)

  function handleChange(name: string, value: string) {
    setProfile((previous) => (previous ? { ...previous, [name]: value } : previous))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
    setFormError(null)
    setSuccess(false)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile) return
    const nextErrors = validateMemberProfileDraft(profile)
    setErrors(nextErrors)
    const firstError = Object.values(nextErrors)[0]
    if (firstError) {
      setFormError(firstError)
      return
    }
    setSaving(true)
    setFormError(null)
    setSuccess(false)
    try {
      await updateCrmProfile(profile, files)
      setFiles({ profileImage: null, documentProof: null })
      setSuccess(true)
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Error updating profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <CrmPageHeader
        title="My Profile"
        description="Manage your member details, contact information and documents."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.crm)}>
              <ArrowLeft className="size-3.5" /> Dashboard
            </Button>
            <Button type="submit" form="crm-profile-form" size="sm" disabled={saving}>
              <Save className="size-3.5" /> {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </>
        }
      />

      {success ? (
        <p
          role="status"
          className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
        >
          <CheckCircle2 className="size-4" /> Profile updated successfully.
        </p>
      ) : null}
      {formError ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {formError}
        </p>
      ) : null}

      <form id="crm-profile-form" onSubmit={handleSubmit} noValidate>
        <MemberForm
          value={profile}
          errors={errors}
          gotras={gotras}
          states={states}
          files={files}
          imagePreviewUrl={imagePreview}
          docPreviewUrl={docPreview}
          onChange={handleChange}
          onProfileImageChange={(file) => {
            setFiles((previous) => ({ ...previous, profileImage: file }))
            setSuccess(false)
          }}
          onDocumentChange={(file) => {
            setFiles((previous) => ({ ...previous, documentProof: file }))
            setSuccess(false)
          }}
        />
        <div className="mt-6 flex flex-col-reverse gap-3 [&>*]:w-full sm:flex-row sm:justify-end sm:[&>*]:w-auto">
          <Button variant="outline" onClick={() => navigate(ROUTES.crm)}>
            Back
          </Button>
          <Button type="submit" disabled={saving}>
            <Save className="size-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}
