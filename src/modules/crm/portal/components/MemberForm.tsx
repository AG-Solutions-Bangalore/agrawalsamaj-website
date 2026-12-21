import { Field, Input, Select } from '@/components/ui'
import {
  BLOOD_GROUP_OPTIONS,
  GENDER_OPTIONS,
  ID_PROOF_OPTIONS,
  MAIL_ADDRESS_OPTIONS,
  MARITAL_OPTIONS,
  OTHER_ORG_OPTIONS,
  YES_NO_OPTIONS,
} from '@/constants'
import type { CrmFiles, CrmMember, MemberFieldErrors } from '../types'

interface MemberFormProps {
  value: CrmMember
  errors?: MemberFieldErrors
  gotras: string[]
  states: string[]
  files: CrmFiles
  imagePreviewUrl?: string | null
  docPreviewUrl?: string | null
  showMid?: boolean
  /** Blood donation choices; reference admin edit adds "In Emergency". */
  donateBloodOptions?: readonly string[]
  onChange: (name: string, value: string) => void
  onProfileImageChange: (file: File | null) => void
  onDocumentChange: (file: File | null) => void
}

const DIGIT_FIELDS = new Set([
  'user_mobile_number',
  'spouse_mobile',
  'father_mobile',
  'residential_pin',
  'office_pin',
  'office_phone',
  'whats_app',
  'user_resident_to_bang_since',
  'f_mintrophone',
  'f_mmemno',
])

function optionsWithCurrent(options: readonly string[], current: string | undefined) {
  if (!current || options.includes(current)) return options
  return [current, ...options]
}

function renderOptions(options: readonly string[]) {
  return options.map((option) => (
    <option key={option} value={option}>
      {option}
    </option>
  ))
}

export function MemberForm({
  value,
  errors = {},
  gotras,
  states,
  files,
  imagePreviewUrl,
  docPreviewUrl,
  showMid = false,
  donateBloodOptions = YES_NO_OPTIONS,
  onChange,
  onProfileImageChange,
  onDocumentChange,
}: MemberFormProps) {
  const text = (name: keyof CrmMember) => String(value[name] ?? '')

  function handleInput(name: string, raw: string) {
    let next = raw
    if (DIGIT_FIELDS.has(name) && next && !/^\d*$/.test(next)) return
    if (name === 'user_pan_no') next = next.toUpperCase()
    onChange(name, next)
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-semibold text-stone-900">Personal Details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Full Name" error={errors.name}>
            <Input
              name="name"
              value={text('name')}
              onChange={(event) => handleInput('name', event.target.value)}
            />
          </Field>
          <Field label="Gender" error={errors.user_gender}>
            <Select
              name="user_gender"
              value={text('user_gender')}
              onChange={(event) => handleInput('user_gender', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(GENDER_OPTIONS, text('user_gender')))}
            </Select>
          </Field>
          <Field label="Gotra" error={errors.gotra}>
            <Select
              name="gotra"
              value={text('gotra')}
              onChange={(event) => handleInput('gotra', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(gotras, text('gotra')))}
            </Select>
          </Field>
          <Field label="State" error={errors.state}>
            <Select
              name="state"
              value={text('state')}
              onChange={(event) => handleInput('state', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(states, text('state')))}
            </Select>
          </Field>
          <Field label="Date of Birth" error={errors.user_dob}>
            <Input
              type="date"
              name="user_dob"
              value={text('user_dob')}
              onChange={(event) => handleInput('user_dob', event.target.value)}
            />
          </Field>
          <Field label="Blood Group" error={errors.user_blood}>
            <Select
              name="user_blood"
              value={text('user_blood')}
              onChange={(event) => handleInput('user_blood', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(BLOOD_GROUP_OPTIONS, text('user_blood')))}
            </Select>
          </Field>
          <Field label="Qualification" error={errors.user_qualification}>
            <Input
              name="user_qualification"
              value={text('user_qualification')}
              onChange={(event) => handleInput('user_qualification', event.target.value)}
            />
          </Field>
          <Field label="Mobile No" required error={errors.user_mobile_number}>
            <Input
              name="user_mobile_number"
              inputMode="numeric"
              maxLength={10}
              value={text('user_mobile_number')}
              onChange={(event) => handleInput('user_mobile_number', event.target.value)}
            />
          </Field>
          <Field label="WhatsApp No" error={errors.whats_app}>
            <Input
              name="whats_app"
              inputMode="numeric"
              maxLength={10}
              value={text('whats_app')}
              onChange={(event) => handleInput('whats_app', event.target.value)}
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <Input
              type="email"
              name="email"
              value={text('email')}
              onChange={(event) => handleInput('email', event.target.value)}
            />
          </Field>
          <Field label="Identification Type" error={errors.user_proof_identification}>
            <Select
              name="user_proof_identification"
              value={text('user_proof_identification')}
              onChange={(event) => handleInput('user_proof_identification', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(
                optionsWithCurrent(ID_PROOF_OPTIONS, text('user_proof_identification')),
              )}
            </Select>
          </Field>
          <Field label="PAN No" error={errors.user_pan_no}>
            <Input
              name="user_pan_no"
              maxLength={10}
              value={text('user_pan_no')}
              onChange={(event) => handleInput('user_pan_no', event.target.value)}
              className="uppercase"
            />
          </Field>
          <Field label="Native Place" error={errors.native_place}>
            <Input
              name="native_place"
              value={text('native_place')}
              onChange={(event) => handleInput('native_place', event.target.value)}
            />
          </Field>
          {showMid ? (
            <Field label="Membership ID (Admin Only)" error={errors.user_mid}>
              <Input
                name="user_mid"
                maxLength={4}
                value={text('user_mid')}
                readOnly
                className="bg-stone-50 font-bold"
              />
            </Field>
          ) : null}
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-semibold text-stone-900">Family & Spouse</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Marital Status" error={errors.married}>
            <Select
              name="married"
              value={text('married')}
              onChange={(event) => handleInput('married', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(MARITAL_OPTIONS, text('married')))}
            </Select>
          </Field>
          {value.married === 'Yes' ? (
            <>
              <Field label="Anniversary Date" error={errors.f_mannidate}>
                <Input
                  type="date"
                  name="f_mannidate"
                  value={text('f_mannidate')}
                  onChange={(event) => handleInput('f_mannidate', event.target.value)}
                />
              </Field>
              <Field label="Spouse Name" error={errors.spouse_name}>
                <Input
                  name="spouse_name"
                  value={text('spouse_name')}
                  onChange={(event) => handleInput('spouse_name', event.target.value)}
                />
              </Field>
              <Field label="Spouse Mobile" error={errors.spouse_mobile}>
                <Input
                  name="spouse_mobile"
                  inputMode="numeric"
                  maxLength={10}
                  value={text('spouse_mobile')}
                  onChange={(event) => handleInput('spouse_mobile', event.target.value)}
                />
              </Field>
              <Field label="Spouse DOB" error={errors.spouse_dob}>
                <Input
                  type="date"
                  name="spouse_dob"
                  value={text('spouse_dob')}
                  onChange={(event) => handleInput('spouse_dob', event.target.value)}
                />
              </Field>
              <Field label="Spouse Blood Group" error={errors.spouse_blood_group}>
                <Select
                  name="spouse_blood_group"
                  value={text('spouse_blood_group')}
                  onChange={(event) => handleInput('spouse_blood_group', event.target.value)}
                >
                  <option value="">Select</option>
                  {renderOptions(
                    optionsWithCurrent(BLOOD_GROUP_OPTIONS, text('spouse_blood_group')),
                  )}
                </Select>
              </Field>
              <Field label="Spouse Qualification" error={errors.spouse_qualification}>
                <Input
                  name="spouse_qualification"
                  value={text('spouse_qualification')}
                  onChange={(event) => handleInput('spouse_qualification', event.target.value)}
                />
              </Field>
            </>
          ) : null}
          <Field label="Father Name" error={errors.father_name}>
            <Input
              name="father_name"
              value={text('father_name')}
              onChange={(event) => handleInput('father_name', event.target.value)}
            />
          </Field>
          <Field label="Father Mobile" error={errors.father_mobile}>
            <Input
              name="father_mobile"
              inputMode="numeric"
              maxLength={10}
              value={text('father_mobile')}
              onChange={(event) => handleInput('father_mobile', event.target.value)}
            />
          </Field>
          <Field label="Father DOB" error={errors.father_dob}>
            <Input
              type="date"
              name="father_dob"
              value={text('father_dob')}
              onChange={(event) => handleInput('father_dob', event.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-semibold text-stone-900">Address & Contact</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Residential Address" error={errors.residential_add} className="sm:col-span-2">
            <Input
              name="residential_add"
              value={text('residential_add')}
              onChange={(event) => handleInput('residential_add', event.target.value)}
            />
          </Field>
          <Field label="Landmark" error={errors.residential_landmark}>
            <Input
              name="residential_landmark"
              value={text('residential_landmark')}
              onChange={(event) => handleInput('residential_landmark', event.target.value)}
            />
          </Field>
          <Field label="City" error={errors.residential_city}>
            <Input
              name="residential_city"
              value={text('residential_city')}
              onChange={(event) => handleInput('residential_city', event.target.value)}
            />
          </Field>
          <Field label="Pincode" error={errors.residential_pin}>
            <Input
              name="residential_pin"
              inputMode="numeric"
              maxLength={6}
              value={text('residential_pin')}
              onChange={(event) => handleInput('residential_pin', event.target.value)}
            />
          </Field>
          <Field label="Resident Since (Year)" error={errors.user_resident_to_bang_since}>
            <Input
              name="user_resident_to_bang_since"
              inputMode="numeric"
              maxLength={4}
              value={text('user_resident_to_bang_since')}
              onChange={(event) =>
                handleInput('user_resident_to_bang_since', event.target.value)
              }
            />
          </Field>
          <Field label="Office Address" error={errors.office_add} className="sm:col-span-2">
            <Input
              name="office_add"
              value={text('office_add')}
              onChange={(event) => handleInput('office_add', event.target.value)}
            />
          </Field>
          <Field label="Landmark" error={errors.office_landmark}>
            <Input
              name="office_landmark"
              value={text('office_landmark')}
              onChange={(event) => handleInput('office_landmark', event.target.value)}
            />
          </Field>
          <Field label="City" error={errors.office_city}>
            <Input
              name="office_city"
              value={text('office_city')}
              onChange={(event) => handleInput('office_city', event.target.value)}
            />
          </Field>
          <Field label="Pincode" error={errors.office_pin}>
            <Input
              name="office_pin"
              inputMode="numeric"
              maxLength={6}
              value={text('office_pin')}
              onChange={(event) => handleInput('office_pin', event.target.value)}
            />
          </Field>
          <Field label="Office Phone" error={errors.office_phone}>
            <Input
              name="office_phone"
              inputMode="numeric"
              value={text('office_phone')}
              onChange={(event) => handleInput('office_phone', event.target.value)}
            />
          </Field>
          <Field label="Courier / Mail Preference" error={errors.mailaddress}>
            <Select
              name="mailaddress"
              value={text('mailaddress')}
              onChange={(event) => handleInput('mailaddress', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(MAIL_ADDRESS_OPTIONS, text('mailaddress')))}
            </Select>
          </Field>
          <Field label="Donate Blood?" error={errors.donate_blood}>
            <Select
              name="donate_blood"
              value={text('donate_blood')}
              onChange={(event) => handleInput('donate_blood', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(donateBloodOptions, text('donate_blood')))}
            </Select>
          </Field>
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-semibold text-stone-900">
          Community & Introduction
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Member of Other Organizations?" error={errors.f_motherorga}>
            <Select
              name="f_motherorga"
              value={text('f_motherorga')}
              onChange={(event) => handleInput('f_motherorga', event.target.value)}
            >
              <option value="">Select</option>
              {renderOptions(optionsWithCurrent(OTHER_ORG_OPTIONS, text('f_motherorga')))}
            </Select>
          </Field>
          {value.f_motherorga === 'Yes' ? (
            <>
              <Field label="Organization Name" error={errors.org_name}>
                <Input
                  name="org_name"
                  value={text('org_name')}
                  onChange={(event) => handleInput('org_name', event.target.value)}
                />
              </Field>
              <Field label="Organization Type" error={errors.org_type}>
                <Input
                  name="org_type"
                  value={text('org_type')}
                  onChange={(event) => handleInput('org_type', event.target.value)}
                />
              </Field>
              <Field label="Main Product / Service" error={errors.org_product}>
                <Input
                  name="org_product"
                  value={text('org_product')}
                  onChange={(event) => handleInput('org_product', event.target.value)}
                />
              </Field>
            </>
          ) : null}
          <Field label="Introduced By" error={errors.f_mintroby}>
            <Input
              name="f_mintroby"
              value={text('f_mintroby')}
              onChange={(event) => handleInput('f_mintroby', event.target.value)}
            />
          </Field>
          <Field label="Introducer MID" error={errors.f_mmemno}>
            <Input
              name="f_mmemno"
              value={text('f_mmemno')}
              onChange={(event) => handleInput('f_mmemno', event.target.value)}
            />
          </Field>
          <Field label="Introducer Phone" error={errors.f_mintrophone}>
            <Input
              name="f_mintrophone"
              inputMode="numeric"
              maxLength={10}
              value={text('f_mintrophone')}
              onChange={(event) => handleInput('f_mintrophone', event.target.value)}
            />
          </Field>
          <Field label="Introducer Address" error={errors.f_mintroadd} className="sm:col-span-2">
            <Input
              name="f_mintroadd"
              value={text('f_mintroadd')}
              onChange={(event) => handleInput('f_mintroadd', event.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-semibold text-stone-900">Photo & ID Proof</h2>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-2xl border border-black/[0.06] bg-stone-100">
              {imagePreviewUrl ? (
                <img
                  src={imagePreviewUrl}
                  alt="Member profile"
                  className="size-full object-cover"
                />
              ) : (
                <span className="px-2 text-center text-[10px] font-semibold text-stone-500">
                  No photo
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Field label="Profile Image" hint={files.profileImage?.name ?? 'JPG / PNG'}>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    onProfileImageChange(event.target.files?.[0] ?? null)
                  }
                />
              </Field>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-2xl border border-black/[0.06] bg-stone-100">
              {docPreviewUrl ? (
                <img
                  src={docPreviewUrl}
                  alt="ID proof preview"
                  className="size-full object-cover"
                />
              ) : (
                <span className="px-2 text-center text-[10px] font-semibold text-stone-500">
                  No document
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Field
                label="ID Proof Document"
                hint={files.documentProof?.name ?? 'Aadhaar / PAN / Passport'}
              >
                <Input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(event) => onDocumentChange(event.target.files?.[0] ?? null)}
                />
              </Field>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
