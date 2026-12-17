import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Send } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, ButtonLink, Card, Field, Input, Select } from '@/components/ui'
import {
  BLOOD_GROUP_OPTIONS,
  DEFAULT_MEMBERSHIP_FEE,
  GENDER_OPTIONS,
  ID_PROOF_OPTIONS,
  MAIL_ADDRESS_OPTIONS,
  MARITAL_OPTIONS,
  MEMBERSHIP_FEE_OPTIONS,
  OTHER_ORG_OPTIONS,
  ROUTES,
  YES_NO_OPTIONS,
} from '@/constants'
import { ApiError } from '@/lib/http-client'
import {
  REGISTER_DIGIT_FIELDS,
  createEmptyRegisterForm,
  fetchGotras,
  fetchStates,
  getProofNumberConfig,
  isRegisterSuccess,
  readApiMessage,
  sendRegisterOtp,
  submitRegistration,
  validateRegisterField,
  validateRegisterForm,
} from '../api/membership.api'
import {
  REGISTER_STEPS,
  findStepIndexWithErrors,
  validateRegisterStep,
  type RegisterStepField,
} from '../api/register-steps'
import type {
  RegisterFieldErrors,
  RegisterFieldName,
  RegisterFiles,
  RegisterFormValues,
} from '../types'
import { OtpDialog } from './OtpDialog'
import { RegisterStepper } from './RegisterStepper'

const HELPER_TEXT = 'block text-xs text-muted'
const TODAY_ISO = new Date().toISOString().split('T')[0]

export function RegisterForm() {
  const [values, setValues] = useState<RegisterFormValues>(() =>
    createEmptyRegisterForm(DEFAULT_MEMBERSHIP_FEE),
  )
  const [files, setFiles] = useState<RegisterFiles>({ profileImage: null, documentProof: null })
  const [errors, setErrors] = useState<RegisterFieldErrors>({})
  const [gotras, setGotras] = useState<string[]>([])
  const [states, setStates] = useState<string[]>([])
  const [optionsFailed, setOptionsFailed] = useState(false)
  const [optionsLoaded, setOptionsLoaded] = useState(false)
  const [optionsAttempt, setOptionsAttempt] = useState(0)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [otpOpen, setOtpOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [furthestStep, setFurthestStep] = useState(0)
  const topRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let active = true
    setOptionsFailed(false)
    setOptionsLoaded(false)
    Promise.all([fetchGotras(), fetchStates()])
      .then(([gotraList, stateList]) => {
        if (!active) return
        setGotras(gotraList.map((item) => item.gotra_name))
        setStates(stateList.map((item) => item.state_name))
        setOptionsLoaded(true)
      })
      .catch(() => {
        if (active) setOptionsFailed(true)
      })
    return () => {
      active = false
    }
  }, [optionsAttempt])

  const gotraChoices = useMemo(() => {
    if (!values.f_mgotra || gotras.includes(values.f_mgotra)) return gotras
    return [values.f_mgotra, ...gotras]
  }, [gotras, values.f_mgotra])

  const stateChoices = useMemo(() => {
    if (!values.f_mstate || states.includes(values.f_mstate)) return states
    return [values.f_mstate, ...states]
  }, [states, values.f_mstate])

  function updateField(name: RegisterFieldName, rawValue: string) {
    let value = rawValue
    if (REGISTER_DIGIT_FIELDS.has(name) && value && !/^\d*$/.test(value)) return

    const next = { ...values, [name]: value }

    // Parent fields control whether their dependent fields are enabled.
    // Clearing a parent also clears its child values and errors.
    if (name === 'user_proof_identification') next.user_pan_no = ''
    if (name === 'married' && value !== 'Yes') {
      next.spouse_name = ''
      next.spouse_mobile = ''
      next.spouse_dob = ''
      next.f_mannidate = ''
    }
    if (name === 'f_motherorga' && value !== 'Yes') {
      next.org_name = ''
      next.org_type = ''
    }
    if (name === 'org_name' && !value.trim()) next.org_type = ''
    if (name === 'f_mintroby' && !value.trim()) {
      next.f_mmemno = ''
      next.f_mintrophone = ''
      next.f_mintroadd = ''
    }

    const nextErrors: RegisterFieldErrors = {
      ...errors,
      [name]: validateRegisterField(name, next),
    }
    if (name === 'user_proof_identification') delete nextErrors.user_pan_no
    if (name === 'married' && value !== 'Yes') {
      delete nextErrors.spouse_name
      delete nextErrors.spouse_mobile
      delete nextErrors.spouse_dob
      delete nextErrors.f_mannidate
    }
    if (name === 'f_motherorga' && value !== 'Yes') {
      delete nextErrors.org_name
      delete nextErrors.org_type
    }
    if (name === 'org_name' && !value.trim()) delete nextErrors.org_type
    if (name === 'f_mintroby' && !value.trim()) {
      delete nextErrors.f_mmemno
      delete nextErrors.f_mintrophone
      delete nextErrors.f_mintroadd
    }

    setValues(next)
    setErrors(nextErrors)
    setFormError(null)
  }

  function handleProofNumberInput(raw: string) {
    const config = getProofNumberConfig(values.user_proof_identification)
    let value = raw
    if (config.numericOnly) value = value.replace(/\D/g, '')
    if (config.alphanumericOnly) value = value.replace(/[^A-Za-z0-9]/g, '')
    if (config.uppercase) value = value.toUpperCase()
    updateField('user_pan_no', value)
  }

  function handleInput(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    updateField(event.target.name as RegisterFieldName, event.target.value)
  }

  function setFile(field: 'document_proof' | 'profile_image', file: File | null) {
    setFiles((previous) =>
      field === 'profile_image'
        ? { ...previous, profileImage: file }
        : { ...previous, documentProof: file },
    )
    setErrors((previous) => {
      if (!file || !previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setFormError(null)
  }

  function applyStepErrors(stepFields: RegisterStepField[], stepErrors: RegisterFieldErrors) {
    setErrors((previous) => {
      const next = { ...previous }
      for (const field of stepFields) {
        if (stepErrors[field]) next[field] = stepErrors[field]
        else delete next[field]
      }
      return next
    })
  }

  function focusFirstInvalid(nextErrors: RegisterFieldErrors, fields: RegisterStepField[]) {
    for (const field of fields) {
      if (!nextErrors[field]) continue
      const id =
        field === 'document_proof'
          ? 'user_proof_doc'
          : field === 'profile_image'
            ? 'agrawal_image'
            : field
      const element = document.getElementById(id)
      if (element) {
        element.focus({ preventScroll: true })
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }
    }
  }

  function goToStep(index: number) {
    setStepIndex(index)
    setFurthestStep((previous) => Math.max(previous, index))
    setFormError(null)
    window.requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  function handleNext() {
    const step = REGISTER_STEPS[stepIndex]
    const stepErrors = validateRegisterStep(step, values, files)
    applyStepErrors(step.fields, stepErrors)
    if (Object.keys(stepErrors).length > 0) {
      setFormError('Please fix the highlighted fields before continuing.')
      focusFirstInvalid(stepErrors, step.fields)
      return
    }
    setFormError(null)
    goToStep(stepIndex + 1)
  }

  function handleBack() {
    if (stepIndex === 0) return
    goToStep(stepIndex - 1)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (stepIndex < REGISTER_STEPS.length - 1) {
      handleNext()
      return
    }

    const nextErrors = validateRegisterForm(values, files)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalidStep = findStepIndexWithErrors(nextErrors)
      const targetIndex = firstInvalidStep >= 0 ? firstInvalidStep : stepIndex
      const targetFields = REGISTER_STEPS[targetIndex].fields
      if (targetIndex !== stepIndex) {
        setStepIndex(targetIndex)
        setFormError('Please fix the highlighted fields before continuing.')
        window.setTimeout(() => focusFirstInvalid(nextErrors, targetFields), 60)
      } else {
        setFormError('Please fix the highlighted fields before continuing.')
        focusFirstInvalid(nextErrors, targetFields)
      }
      return
    }

    setSendingOtp(true)
    setFormError(null)
    try {
      const response = await sendRegisterOtp(values.user_mobile_number)
      if (isRegisterSuccess(response)) {
        setOtpOpen(true)
      } else {
        setFormError(readApiMessage(response, 'Failed to send OTP. Please try again.'))
      }
    } catch (error) {
      setFormError(
        error instanceof ApiError ? error.message : 'An error occurred while sending the OTP.',
      )
    } finally {
      setSendingOtp(false)
    }
  }

  async function handleResend(): Promise<{ ok: boolean; message?: string }> {
    try {
      const response = await sendRegisterOtp(values.user_mobile_number)
      if (isRegisterSuccess(response)) return { ok: true }
      return { ok: false, message: readApiMessage(response, 'Failed to resend OTP') }
    } catch (error) {
      return {
        ok: false,
        message: error instanceof ApiError ? error.message : 'Error resending OTP',
      }
    }
  }

  async function handleVerify(otp: string): Promise<string | null> {
    try {
      const response = await submitRegistration(values, files, otp)
      if (isRegisterSuccess(response)) {
        setOtpOpen(false)
        setSubmitted(true)
        return null
      }
      return readApiMessage(response, 'Registration failed. Please try again.')
    } catch (error) {
      return error instanceof ApiError
        ? error.message
        : 'An error occurred during registration.'
    }
  }

  function resetForm() {
    setValues(createEmptyRegisterForm(DEFAULT_MEMBERSHIP_FEE))
    setFiles({ profileImage: null, documentProof: null })
    setErrors({})
    setFormError(null)
    setSubmitted(false)
    setStepIndex(0)
    setFurthestStep(0)
  }

  if (submitted) {
    return (
      <Card className="mx-auto max-w-2xl p-8 text-center shadow-card">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="mt-4 font-display text-3xl font-bold text-brand-900">Registration submitted</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Thank you, {values.appli_name}. Your membership application has been received and is
          awaiting verification by the Samaj office. You will receive updates on your registered
          mobile number.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={resetForm}>
            Register another member
          </Button>
          <ButtonLink to={ROUTES.login}>Member login</ButtonLink>
          <ButtonLink to={ROUTES.home} variant="ghost">
            Back to home
          </ButtonLink>
        </div>
      </Card>
    )
  }

  const fieldError = (name: RegisterFieldName) => errors[name]
  const currentStep = REGISTER_STEPS[stepIndex]
  const isLastStep = stepIndex === REGISTER_STEPS.length - 1

  function optionsFor(list: readonly string[]) {
    return list.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))
  }

  function renderPersonalStep() {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Full Name" required error={fieldError('appli_name')}>
          <Input
            id="appli_name"
            name="appli_name"
            value={values.appli_name}
            onChange={handleInput}
            autoComplete="name"
            placeholder="Name as per proof"
          />
        </Field>

        <Field label="Gender" required error={fieldError('user_gender')}>
          <Select
            id="user_gender"
            name="user_gender"
            value={values.user_gender}
            onChange={handleInput}
          >
            <option value="">Select gender</option>
            {optionsFor(GENDER_OPTIONS)}
          </Select>
        </Field>

        <Field label="Gotra" required error={fieldError('f_mgotra')}>
          <Select
            id="f_mgotra"
            name="f_mgotra"
            value={values.f_mgotra}
            onChange={handleInput}
            disabled={!optionsLoaded}
          >
            <option value="">{optionsLoaded ? 'Select gotra' : 'Loading gotras...'}</option>
            {gotraChoices.map((gotra) => (
              <option key={gotra} value={gotra}>
                {gotra}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="State" required error={fieldError('f_mstate')}>
          <Select
            id="f_mstate"
            name="f_mstate"
            value={values.f_mstate}
            onChange={handleInput}
            disabled={!optionsLoaded}
          >
            <option value="">{optionsLoaded ? 'Select state' : 'Loading states...'}</option>
            {stateChoices.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Mobile No" required error={fieldError('user_mobile_number')}>
          <Input
            id="user_mobile_number"
            name="user_mobile_number"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={values.user_mobile_number}
            onChange={handleInput}
            autoComplete="tel"
            placeholder="10-digit mobile number"
          />
        </Field>

        <Field label="Email Address" required error={fieldError('appli_email')}>
          <Input
            id="appli_email"
            name="appli_email"
            type="email"
            value={values.appli_email}
            onChange={handleInput}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </Field>

        <Field label="Date of Birth" required error={fieldError('f_mdob')}>
          <Input
            id="f_mdob"
            name="f_mdob"
            type="date"
            max={TODAY_ISO}
            value={values.f_mdob}
            onChange={handleInput}
          />
        </Field>

        <Field label="Blood Group" error={fieldError('f_mblood')}>
          <Select
            id="f_mblood"
            name="f_mblood"
            value={values.f_mblood}
            onChange={handleInput}
          >
            <option value="">Select blood group</option>
            {optionsFor(BLOOD_GROUP_OPTIONS)}
          </Select>
        </Field>

        <Field label="Qualification" required error={fieldError('user_qualification')}>
          <Input
            id="user_qualification"
            name="user_qualification"
            value={values.user_qualification}
            onChange={handleInput}
            placeholder="e.g. B.Com, B.E."
          />
        </Field>
      </div>
    )
  }

  function renderDocumentsStep() {
    const proofConfig = getProofNumberConfig(values.user_proof_identification)
    const proofSelected = Boolean(values.user_proof_identification)

    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Proof Identification"
          required
          error={fieldError('user_proof_identification')}
          hint="Select the document you will upload as proof."
        >
          <Select
            id="user_proof_identification"
            name="user_proof_identification"
            value={values.user_proof_identification}
            onChange={handleInput}
          >
            <option value="">Select ID proof</option>
            {optionsFor(ID_PROOF_OPTIONS)}
          </Select>
        </Field>

        <Field
          label={proofConfig.label}
          required={proofSelected}
          error={fieldError('user_pan_no')}
          hint={proofConfig.hint}
        >
          <Input
            id="user_pan_no"
            name="user_pan_no"
            value={values.user_pan_no}
            onChange={(event) => handleProofNumberInput(event.target.value)}
            maxLength={proofConfig.maxLength}
            inputMode={proofConfig.numericOnly ? 'numeric' : 'text'}
            placeholder={proofConfig.placeholder}
            disabled={!proofSelected}
            className={proofConfig.uppercase ? 'uppercase' : undefined}
            aria-describedby="user_pan_no_hint"
          />
        </Field>

        <p className="-mt-2 text-xs text-muted sm:col-span-2">
          {proofSelected
            ? `You selected ${values.user_proof_identification}. Make sure the number matches the uploaded document.`
            : 'Select a proof identification type above to enable the proof number field.'}
        </p>

        <Field
          label="Upload Document Proof"
          required
          error={errors.document_proof}
          hint={files.documentProof ? files.documentProof.name : 'Aadhaar / PAN / Passport copy'}
        >
          <Input
            id="user_proof_doc"
            type="file"
            accept="image/*,.pdf"
            onChange={(event) => setFile('document_proof', event.target.files?.[0] ?? null)}
          />
        </Field>

        <Field
          label="Profile Image"
          required
          error={errors.profile_image}
          hint={files.profileImage ? files.profileImage.name : 'Recent passport-style photo'}
        >
          <Input
            id="agrawal_image"
            type="file"
            accept="image/*"
            onChange={(event) => setFile('profile_image', event.target.files?.[0] ?? null)}
          />
        </Field>
      </div>
    )
  }

  function renderFamilyStep() {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Are you married?" required error={fieldError('married')}>
          <Select id="married" name="married" value={values.married} onChange={handleInput}>
            <option value="">Select</option>
            {optionsFor(MARITAL_OPTIONS)}
          </Select>
        </Field>

        {values.married !== 'No' ? (
          <>
            {values.married !== 'Yes' ? (
              <p className="rounded-xl border border-dashed border-brand-900/15 bg-cream-50 px-3 py-2 text-xs text-muted sm:col-span-2 lg:col-span-3">
                Select <span className="font-bold text-brand-800">Yes</span> in “Are you
                married?” to unlock the spouse details below.
              </p>
            ) : null}
            <Field label="Spouse Name" required={values.married === 'Yes'} error={fieldError('spouse_name')}>
              <Input
                id="spouse_name"
                name="spouse_name"
                value={values.spouse_name}
                onChange={handleInput}
                disabled={values.married !== 'Yes'}
                placeholder={values.married === 'Yes' ? undefined : 'Select Yes above first'}
              />
            </Field>
            <Field label="Spouse Mobile No" required={values.married === 'Yes'} error={fieldError('spouse_mobile')}>
              <Input
                id="spouse_mobile"
                name="spouse_mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={values.spouse_mobile}
                onChange={handleInput}
                disabled={values.married !== 'Yes'}
              />
            </Field>
            <Field label="Spouse DOB" required={values.married === 'Yes'} error={fieldError('spouse_dob')}>
              <Input
                id="spouse_dob"
                name="spouse_dob"
                type="date"
                max={TODAY_ISO}
                value={values.spouse_dob}
                onChange={handleInput}
                disabled={values.married !== 'Yes'}
              />
            </Field>
            <Field
              label="Spouse Anniversary Date"
              required={values.married === 'Yes'}
              error={fieldError('f_mannidate')}
            >
              <Input
                id="f_mannidate"
                name="f_mannidate"
                type="date"
                max={TODAY_ISO}
                value={values.f_mannidate}
                onChange={handleInput}
                disabled={values.married !== 'Yes'}
              />
            </Field>
          </>
        ) : null}

        <Field label="Father Name" required error={fieldError('father_name')}>
          <Input
            id="father_name"
            name="father_name"
            value={values.father_name}
            onChange={handleInput}
          />
        </Field>
        <Field label="Father Date of Birth" error={fieldError('f_mfdob')}>
          <Input
            id="f_mfdob"
            name="f_mfdob"
            type="date"
            max={TODAY_ISO}
            value={values.f_mfdob}
            onChange={handleInput}
          />
        </Field>
        <Field label="Father's Mobile No" required error={fieldError('father_mobile')}>
          <Input
            id="father_mobile"
            name="father_mobile"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={values.father_mobile}
            onChange={handleInput}
          />
        </Field>
        <Field label="Nativeplace" required error={fieldError('native_place')}>
          <Input
            id="native_place"
            name="native_place"
            value={values.native_place}
            onChange={handleInput}
          />
        </Field>
      </div>
    )
  }

  function renderContactStep() {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Field
          label="Residential Address"
          required
          error={fieldError('residential_add')}
          className="sm:col-span-2"
        >
          <Input
            id="residential_add"
            name="residential_add"
            value={values.residential_add}
            onChange={handleInput}
          />
        </Field>
        <Field label="Landmark" required error={fieldError('residential_landmark')}>
          <Input
            id="residential_landmark"
            name="residential_landmark"
            value={values.residential_landmark}
            onChange={handleInput}
          />
        </Field>
        <Field label="City" required error={fieldError('residential_city')}>
          <Input
            id="residential_city"
            name="residential_city"
            value={values.residential_city}
            onChange={handleInput}
          />
        </Field>
        <Field label="Pincode" required error={fieldError('residential_pin')}>
          <Input
            id="residential_pin"
            name="residential_pin"
            inputMode="numeric"
            maxLength={6}
            value={values.residential_pin}
            onChange={handleInput}
          />
        </Field>

        <Field
          label="Office Address"
          error={fieldError('office_add')}
          className="sm:col-span-2"
        >
          <Input
            id="office_add"
            name="office_add"
            value={values.office_add}
            onChange={handleInput}
          />
        </Field>
        <Field label="Office Landmark" error={fieldError('office_landmark')}>
          <Input
            id="office_landmark"
            name="office_landmark"
            value={values.office_landmark}
            onChange={handleInput}
          />
        </Field>
        <Field label="Office City" error={fieldError('office_city')}>
          <Input
            id="office_city"
            name="office_city"
            value={values.office_city}
            onChange={handleInput}
          />
        </Field>
        <Field label="Office Pincode" error={fieldError('office_pin')}>
          <Input
            id="office_pin"
            name="office_pin"
            inputMode="numeric"
            maxLength={6}
            value={values.office_pin}
            onChange={handleInput}
          />
        </Field>
        <Field label="Office Phone" error={fieldError('office_phone')}>
          <Input
            id="office_phone"
            name="office_phone"
            inputMode="numeric"
            value={values.office_phone}
            onChange={handleInput}
          />
        </Field>
        <Field label="WhatsApp No" required error={fieldError('whats_app')}>
          <Input
            id="whats_app"
            name="whats_app"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={values.whats_app}
            onChange={handleInput}
          />
        </Field>
        <Field label="Mail Address" required error={fieldError('mailaddress')}>
          <Select
            id="mailaddress"
            name="mailaddress"
            value={values.mailaddress}
            onChange={handleInput}
          >
            <option value="">Select mailing address</option>
            {optionsFor(MAIL_ADDRESS_OPTIONS)}
          </Select>
        </Field>
        <Field
          label="Since Resident in Bangalore (Year)"
          required
          error={fieldError('user_resident_to_bang_since')}
        >
          <Input
            id="user_resident_to_bang_since"
            name="user_resident_to_bang_since"
            inputMode="numeric"
            maxLength={4}
            value={values.user_resident_to_bang_since}
            onChange={handleInput}
            placeholder="e.g. 2010"
          />
        </Field>
        <Field label="Donate Blood" required error={fieldError('donate_blood')}>
          <Select
            id="donate_blood"
            name="donate_blood"
            value={values.donate_blood}
            onChange={handleInput}
          >
            <option value="">Select</option>
            {optionsFor(YES_NO_OPTIONS)}
          </Select>
        </Field>
      </div>
    )
  }

  function renderIntroStep() {
    const introducerReady = values.f_mintroby.trim().length > 0
    const orgSelected = values.f_motherorga === 'Yes'
    const orgNameReady = values.org_name.trim().length > 0

    return (
      <div className="space-y-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field
            label="Introduced By (Member Name)"
            required
            error={fieldError('f_mintroby')}
            className="sm:col-span-2"
            hint="Fill this first to enable the introducer's membership, phone and address fields."
          >
            <Input
              id="f_mintroby"
              name="f_mintroby"
              value={values.f_mintroby}
              onChange={handleInput}
            />
          </Field>
          <Field
            label="Membership No. of Introducer"
            required={introducerReady}
            error={fieldError('f_mmemno')}
            hint={introducerReady ? undefined : 'Enter Introduced By name first'}
          >
            <Input
              id="f_mmemno"
              name="f_mmemno"
              inputMode="numeric"
              value={values.f_mmemno}
              onChange={handleInput}
              disabled={!introducerReady}
              placeholder={introducerReady ? undefined : 'Locked'}
            />
          </Field>
          <Field
            label="Phone No. of Introducer"
            required={introducerReady}
            error={fieldError('f_mintrophone')}
            hint={introducerReady ? undefined : 'Enter Introduced By name first'}
          >
            <Input
              id="f_mintrophone"
              name="f_mintrophone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={values.f_mintrophone}
              onChange={handleInput}
              disabled={!introducerReady}
              placeholder={introducerReady ? undefined : 'Locked'}
            />
          </Field>
          <Field
            label="Address of Introducer"
            required={introducerReady}
            error={fieldError('f_mintroadd')}
            className="sm:col-span-2"
            hint={introducerReady ? undefined : 'Enter Introduced By name first'}
          >
            <Input
              id="f_mintroadd"
              name="f_mintroadd"
              value={values.f_mintroadd}
              onChange={handleInput}
              disabled={!introducerReady}
              placeholder={introducerReady ? undefined : 'Locked'}
            />
          </Field>
          <Field
            label="Member of any Other Organizations"
            required
            error={fieldError('f_motherorga')}
          >
            <Select
              id="f_motherorga"
              name="f_motherorga"
              value={values.f_motherorga}
              onChange={handleInput}
            >
              <option value="">Select</option>
              {optionsFor(OTHER_ORG_OPTIONS)}
            </Select>
          </Field>

          {values.f_motherorga !== 'No' ? (
            <>
              {!orgSelected ? (
                <p className="rounded-xl border border-dashed border-brand-900/15 bg-cream-50 px-3 py-2 text-xs text-muted sm:col-span-2 lg:col-span-4">
                  Select <span className="font-bold text-brand-800">Yes</span> in “Member of any
                  Other Organizations” to unlock the organization details below.
                </p>
              ) : null}
              <Field
                label="Organization Name"
                required={orgSelected}
                error={fieldError('org_name')}
                hint={orgSelected ? undefined : 'Select Yes above first'}
              >
                <Input
                  id="org_name"
                  name="org_name"
                  value={values.org_name}
                  onChange={handleInput}
                  disabled={!orgSelected}
                  placeholder={orgSelected ? undefined : 'Locked'}
                />
              </Field>
              <Field
                label="Organization Type"
                required={orgSelected}
                error={fieldError('org_type')}
                hint={
                  !orgSelected
                    ? 'Select Yes above first'
                    : orgNameReady
                      ? undefined
                      : 'Enter Organization Name first'
                }
              >
                <Input
                  id="org_type"
                  name="org_type"
                  value={values.org_type}
                  onChange={handleInput}
                  disabled={!orgSelected || !orgNameReady}
                  placeholder={
                    !orgSelected || !orgNameReady ? 'Locked' : undefined
                  }
                />
              </Field>
            </>
          ) : null}
        </div>

        <fieldset className="space-y-4 border-t border-brand-900/10 pt-6">
          <legend className="font-display text-lg font-bold text-brand-900">
            Membership Fees
          </legend>
          <p className={HELPER_TEXT}>
            Choose the membership category. The selected amount (`priceaga`) is submitted with
            your application.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {MEMBERSHIP_FEE_OPTIONS.map((option) => {
              const selected = values.priceaga === option.value
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition ${
                    selected
                      ? 'border-brand-700 bg-brand-50/70 ring-2 ring-gold-400/40'
                      : 'border-brand-900/10 bg-white hover:border-brand-700/40'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="priceaga"
                      value={option.value}
                      checked={selected}
                      onChange={handleInput}
                      className="size-4 accent-brand-700"
                    />
                    <span>
                      <span className="block text-sm font-bold text-brand-900">
                        {option.label}
                      </span>
                      <span className="block text-xs text-muted">{option.breakdown}</span>
                    </span>
                  </span>
                  <span className="whitespace-nowrap font-display text-lg font-bold text-brand-900">
                    ₹{option.amount.toLocaleString('en-IN')}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
      </div>
    )
  }

  return (
    <>
      <div ref={topRef} className="scroll-mt-24 space-y-4">
        {optionsFailed ? (
          <PageError
            message="Could not load the Gotra and State lists from the server. Please check your connection and retry."
            onRetry={() => setOptionsAttempt((value) => value + 1)}
          />
        ) : null}

        <RegisterStepper
          current={stepIndex}
          furthest={furthestStep}
          onSelect={goToStep}
        />

        <form onSubmit={handleSubmit} noValidate>
          <Card className="p-5 shadow-card sm:p-8">
            <div className="mb-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-700">
                Step {stepIndex + 1} of {REGISTER_STEPS.length}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-brand-900">
                {currentStep.title}
              </h2>
              <p className="mt-1 text-sm text-muted">{currentStep.description}</p>
            </div>

            {currentStep.id === 'personal' ? renderPersonalStep() : null}
            {currentStep.id === 'documents' ? renderDocumentsStep() : null}
            {currentStep.id === 'family' ? renderFamilyStep() : null}
            {currentStep.id === 'contact' ? renderContactStep() : null}
            {currentStep.id === 'intro' ? renderIntroStep() : null}

            {formError ? (
              <p
                role="alert"
                className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
              >
                {formError}
              </p>
            ) : null}

            <div className="mt-7 flex flex-col-reverse items-center justify-between gap-4 border-t border-brand-900/10 pt-5 sm:flex-row">
              {stepIndex > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  className="w-full sm:w-auto"
                >
                  <ArrowLeft className="size-4" /> Previous
                </Button>
              ) : (
                <Link
                  to={ROUTES.login}
                  className="text-sm font-semibold text-ink-soft hover:text-brand-800"
                >
                  Already a member? Login
                </Link>
              )}

              {isLastStep ? (
                <Button
                  key="send-otp"
                  type="submit"
                  size="lg"
                  disabled={sendingOtp}
                  className="w-full sm:w-auto"
                >
                  {sendingOtp ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {sendingOtp ? 'Sending OTP...' : 'Send OTP'}
                </Button>
              ) : (
                <Button
                  key="next"
                  type="button"
                  size="lg"
                  onClick={handleNext}
                  className="w-full sm:w-auto"
                >
                  Next <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </Card>
        </form>
      </div>

      <OtpDialog
        open={otpOpen}
        mobile={values.user_mobile_number}
        onClose={() => setOtpOpen(false)}
        onResend={handleResend}
        onVerify={handleVerify}
      />
    </>
  )
}
