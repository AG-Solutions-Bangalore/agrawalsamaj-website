import {
  apiGet,
  apiPost,
  apiPostMultipart,
  type ApiMutationResponse,
} from '@/lib/http-client'
import type {
  GotraOption,
  OtpRequestPayload,
  RegisterApiResponse,
  RegisterFieldErrors,
  RegisterFieldName,
  RegisterFiles,
  RegisterFormValues,
  StateOption,
} from '../types'

/** Endpoints copied verbatim from the reference CRM (`WEB_API`). */
export const MEMBERSHIP_ENDPOINTS = {
  fetchGotra: 'fetch-web-gotra',
  fetchState: 'fetch-web-state',
  registerOtp: 'web-registerotp',
  insertRegister: 'web-insert-register',
} as const

/**
 * Request field name -> API payload field name, exactly as the reference
 * Register form maps them before building the multipart payload.
 */
export const REGISTER_PAYLOAD_MAP: Partial<Record<RegisterFieldName, string>> = {
  user_gender: 'appli_gender',
  user_mobile_number: 'appli_mno',
  user_qualification: 'f_mqualiself',
  user_proof_identification: 'proof_iden',
  father_name: 'f_mfname',
  father_mobile: 'f_mfmno',
  residential_add: 'f_mresadd',
  residential_landmark: 'f_mresland',
  residential_city: 'f_mrescity',
  residential_pin: 'f_mrespin',
  office_add: 'f_moffiadd',
  office_landmark: 'f_moffiland',
  office_city: 'f_mofficity',
  office_pin: 'f_moffipin',
  office_phone: 'f_moffiphone',
  spouse_name: 'f_msname',
  spouse_mobile: 'f_msmno',
  spouse_dob: 'f_msdob',
  user_resident_to_bang_since: 'f_mresibang',
  donate_blood: 'donateblood',
  priceaga: 'priceaga',
}

/** Fields that only accept digits while typing (reference `onInputChange`). */
export const REGISTER_DIGIT_FIELDS: ReadonlySet<RegisterFieldName> = new Set<RegisterFieldName>([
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

/** Visual order of fields, used to focus the first invalid input on submit. */
export const REGISTER_FIELD_ORDER: Array<RegisterFieldName | 'document_proof' | 'profile_image'> = [
  'appli_name',
  'user_gender',
  'f_mgotra',
  'f_mstate',
  'user_mobile_number',
  'appli_email',
  'f_mdob',
  'f_mblood',
  'user_qualification',
  'user_proof_identification',
  'document_proof',
  'profile_image',
  'user_pan_no',
  'married',
  'spouse_name',
  'spouse_mobile',
  'spouse_dob',
  'f_mannidate',
  'father_name',
  'f_mfdob',
  'father_mobile',
  'native_place',
  'residential_add',
  'residential_landmark',
  'residential_city',
  'residential_pin',
  'office_add',
  'office_landmark',
  'office_city',
  'office_pin',
  'office_phone',
  'whats_app',
  'mailaddress',
  'user_resident_to_bang_since',
  'donate_blood',
  'f_mintroby',
  'f_mmemno',
  'f_mintrophone',
  'f_mintroadd',
  'f_motherorga',
  'org_name',
  'org_type',
]

export function createEmptyRegisterForm(priceaga: string): RegisterFormValues {
  return {
    appli_name: '',
    user_gender: '',
    user_mobile_number: '',
    user_qualification: '',
    user_proof_identification: '',
    appli_email: '',
    f_mgotra: '',
    f_mdob: '',
    f_mblood: '',
    f_mstate: '',
    native_place: '',
    residential_add: '',
    residential_landmark: '',
    residential_city: '',
    residential_pin: '',
    office_add: '',
    office_landmark: '',
    office_city: '',
    office_pin: '',
    office_phone: '',
    mailaddress: '',
    donate_blood: '',
    whats_app: '',
    user_resident_to_bang_since: '',
    married: '',
    f_mannidate: '',
    spouse_name: '',
    user_pan_no: '',
    spouse_mobile: '',
    spouse_dob: '',
    f_mfdob: '',
    father_name: '',
    father_mobile: '',
    f_mintroby: '',
    f_mmemno: '',
    f_mintrophone: '',
    f_mintroadd: '',
    f_motherorga: '',
    org_name: '',
    org_type: '',
    priceaga,
  }
}

export function isRegisterSuccess(response: RegisterApiResponse | null | undefined): boolean {
  if (!response) return false
  return response.code === 200 || response.code === '200'
}

export function readApiMessage(response: RegisterApiResponse | null | undefined, fallback: string): string {
  if (!response) return fallback
  if (typeof response.msg === 'string' && response.msg.trim()) return response.msg.trim()
  if (typeof response.message === 'string' && response.message.trim()) return response.message.trim()
  return fallback
}

export async function fetchGotras(): Promise<GotraOption[]> {
  const response = await apiGet<{
    gotradata?: GotraOption[]
    data?: GotraOption[]
  }>(MEMBERSHIP_ENDPOINTS.fetchGotra)
  return (response.gotradata ?? response.data ?? []).filter((item) => Boolean(item?.gotra_name))
}

export async function fetchStates(): Promise<StateOption[]> {
  const response = await apiGet<{
    statedata?: StateOption[]
    data?: StateOption[]
  }>(MEMBERSHIP_ENDPOINTS.fetchState)
  return (response.statedata ?? response.data ?? []).filter((item) => Boolean(item?.state_name))
}

export function sendRegisterOtp(mobile: string): Promise<RegisterApiResponse> {
  return apiPost<RegisterApiResponse, OtpRequestPayload>(MEMBERSHIP_ENDPOINTS.registerOtp, {
    appli_mno: mobile,
  })
}

/**
 * Validates a single register field. Mirrors the reference `fieldValidators`
 * rules and messages so server-side expectations stay identical.
 */
export function validateRegisterField(
  field: RegisterFieldName,
  values: RegisterFormValues,
): string | undefined {
  const value = values[field] ?? ''
  const currentYear = new Date().getFullYear()

  switch (field) {
    case 'appli_name':
      if (!value) return 'Name is required'
      if (value.length < 2) return 'Name must be at least 2 characters'
      return undefined
    case 'user_gender':
      return value ? undefined : 'Gender is required'
    case 'f_mgotra':
      return value ? undefined : 'Gotra is required'
    case 'f_mstate':
      return value ? undefined : 'State is required'
    case 'user_mobile_number':
      if (!value) return 'Mobile Number is required'
      if (!/^\d{10}$/.test(value)) return 'Mobile Number must be exactly 10 digits'
      if (/^(\d)\1{9}$/.test(value)) return 'Invalid mobile number (repeated digits)'
      return undefined
    case 'appli_email':
      if (!value) return 'Email Address is required'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
      return undefined
    case 'f_mdob':
      if (!value) return 'Date of Birth is required'
      if (new Date(value) > new Date()) return 'Date of Birth cannot be in the future'
      return undefined
    case 'user_qualification':
      return value ? undefined : 'Qualification is required'
    case 'user_proof_identification':
      return value ? undefined : 'Proof Identification is required'
    case 'user_pan_no':
      if (!value) return 'PAN No is required'
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value)) return 'Enter a valid PAN (e.g., ABCDE1234F)'
      return undefined
    case 'father_name':
      if (!value) return 'Father Name is required'
      if (value.length < 2) return 'Father name must be at least 2 characters'
      return undefined
    case 'f_mfdob':
      if (!value) return undefined
      if (Number.isNaN(new Date(value).getTime())) return 'Invalid date'
      if (new Date(value) > new Date()) return "Father's Date of Birth cannot be in the future"
      return undefined
    case 'father_mobile':
      if (!value) return "Father's Mobile No is required"
      if (!/^[6-9]\d{9}$/.test(value)) return 'Enter a 10-digit mobile number'
      if (/^(\d)\1{9}$/.test(value)) return 'Invalid mobile number (repeated digits)'
      return undefined
    case 'native_place':
      if (!value) return 'Native Place is required'
      if (value.length < 2) return 'Native Place must be at least 2 characters'
      return undefined
    case 'residential_add':
      if (!value) return 'Residential Address is required'
      if (value.length < 3) return 'Address must be at least 3 characters'
      return undefined
    case 'residential_landmark':
      if (!value) return 'Residential Landmark is required'
      if (value.length < 2) return 'Landmark must be at least 2 characters'
      return undefined
    case 'residential_city':
      if (!value) return 'Residential City is required'
      if (value.length < 2) return 'City must be at least 2 characters'
      return undefined
    case 'residential_pin':
      if (!value) return 'Residential Pincode is required'
      if (!/^[1-9][0-9]{5}$/.test(value)) {
        return 'Enter a valid 6-digit pincode (first digit cannot be 0)'
      }
      return undefined
    case 'whats_app':
      if (!value) return 'WhatsApp number is required'
      if (value.length !== 10) return 'WhatsApp number must be 10 digits'
      return undefined
    case 'user_resident_to_bang_since': {
      if (!value) return 'Resident in Bangalore since (Year) is required'
      const year = parseInt(value, 10)
      if (!/^\d{4}$/.test(value) || year < 1900 || year > currentYear) {
        return `Enter a valid year (1900 - ${currentYear})`
      }
      return undefined
    }
    case 'f_mintroby':
      if (!value) return 'Introduced By (Member Name) is required'
      if (value.length < 2) return 'Introducer name must be at least 2 characters'
      return undefined
    case 'f_mmemno':
      return value ? undefined : 'Membership No. of Introducer is required'
    case 'f_mintrophone':
      if (!value) return 'Phone No. of Introducer is required'
      if (value.length !== 10) return 'Phone No. of Introducer must be 10 digits'
      return undefined
    case 'f_mintroadd':
      if (!value) return 'Address of Introducer is required'
      if (value.length < 3) return 'Address must be at least 3 characters'
      return undefined
    case 'married':
      return value ? undefined : 'Marital status is required'
    case 'donate_blood':
      return value ? undefined : 'Please select whether you can donate blood'
    case 'mailaddress':
      return value ? undefined : 'Mail Address is required'
    case 'f_motherorga':
      return value ? undefined : 'Please select an option'
    case 'spouse_name':
      if (values.married !== 'Yes') return undefined
      return value.trim() ? undefined : 'Spouse Name is required'
    case 'spouse_mobile':
      if (values.married !== 'Yes') return undefined
      if (!value) return 'Spouse Mobile No is required'
      if (!/^[6-9]\d{9}$/.test(value)) return 'Enter a 10-digit mobile number starting with 6-9'
      return undefined
    case 'spouse_dob':
      if (values.married !== 'Yes') return undefined
      if (!value) return 'Spouse DOB is required'
      if (new Date(value) > new Date()) return 'Date of Birth cannot be in the future'
      return undefined
    case 'f_mannidate':
      if (values.married !== 'Yes') return undefined
      if (!value) return 'Anniversary date is required'
      if (new Date(value) > new Date()) return 'Anniversary date cannot be in the future'
      return undefined
    case 'org_name':
      if (values.f_motherorga !== 'Yes') return undefined
      return value.trim() ? undefined : 'Organization Name is required'
    case 'org_type':
      if (values.f_motherorga !== 'Yes') return undefined
      return value.trim() ? undefined : 'Organization Type is required'
    default:
      return undefined
  }
}

const REQUIRED_FIELDS: RegisterFieldName[] = [
  'appli_name',
  'user_gender',
  'f_mgotra',
  'f_mstate',
  'user_mobile_number',
  'appli_email',
  'f_mdob',
  'user_qualification',
  'user_proof_identification',
  'user_pan_no',
  'father_name',
  'father_mobile',
  'native_place',
  'residential_add',
  'residential_landmark',
  'residential_city',
  'residential_pin',
  'whats_app',
  'user_resident_to_bang_since',
  'f_mintroby',
  'f_mmemno',
  'f_mintrophone',
  'f_mintroadd',
  'married',
  'donate_blood',
  'mailaddress',
  'f_motherorga',
]

/** Full submit validation, matching the reference `validateForm`. */
export function validateRegisterForm(
  values: RegisterFormValues,
  files: RegisterFiles,
): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {}

  for (const field of REQUIRED_FIELDS) {
    const error = validateRegisterField(field, values)
    if (error) errors[field] = error
  }

  // Optional fields still have format rules when filled in.
  for (const field of ['f_mfdob', 'f_mannidate', 'spouse_dob'] as const) {
    const error = validateRegisterField(field, values)
    if (error) errors[field] = error
  }

  if (!files.documentProof) errors.document_proof = 'Document proof is required'
  if (!files.profileImage) errors.profile_image = 'Profile image is required'

  if (values.married === 'Yes') {
    for (const field of ['spouse_name', 'spouse_mobile', 'spouse_dob', 'f_mannidate'] as const) {
      const error = validateRegisterField(field, values)
      if (error) errors[field] = error
    }
  }

  if (values.f_motherorga === 'Yes') {
    for (const field of ['org_name', 'org_type'] as const) {
      const error = validateRegisterField(field, values)
      if (error) errors[field] = error
    }
  }

  return errors
}

/**
 * Builds the `web-insert-register` multipart payload using the reference
 * field mapping (`payloadMap`, `otpcode`, `agrawal_image`/`agrawal_images`,
 * `upload_doc_proof`).
 */
export function buildRegisterFormData(
  values: RegisterFormValues,
  files: RegisterFiles,
  otp: string,
): FormData {
  const data = new FormData()

  ;(Object.keys(values) as RegisterFieldName[]).forEach((key) => {
    const value = values[key]
    if (value !== null && value !== undefined && value !== '') {
      data.append(REGISTER_PAYLOAD_MAP[key] ?? key, value)
    }
  })

  data.append('otpcode', otp)

  if (files.profileImage) {
    data.append('agrawal_image', files.profileImage)
    data.append('agrawal_images', files.profileImage)
  }
  if (files.documentProof) {
    data.append('upload_doc_proof', files.documentProof)
  }

  return data
}

export function submitRegistration(
  values: RegisterFormValues,
  files: RegisterFiles,
  otp: string,
): Promise<RegisterApiResponse> {
  return apiPostMultipart<RegisterApiResponse>(
    MEMBERSHIP_ENDPOINTS.insertRegister,
    buildRegisterFormData(values, files, otp),
  )
}

/** Loose typing helper for callers that only need the generic mutation shape. */
export type MembershipMutationResponse = ApiMutationResponse
