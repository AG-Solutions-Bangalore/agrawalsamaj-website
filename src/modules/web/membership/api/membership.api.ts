import {
  apiGet,
  apiPost,
  apiPostMultipart,
  type ApiMutationResponse,
} from '@/lib/http-client'
import {
  validateDateRule,
  validateDigits,
  validatePattern,
  validateTextRule,
  validateYear,
} from '@/lib/validation'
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

/**
 * The live API answers OTP-send with `code: 201` and registration with `200`,
 * so any 2xx code is treated as success (200 / "200" / 201 / "201" ...).
 */
export function isRegisterSuccess(response: RegisterApiResponse | null | undefined): boolean {
  if (!response) return false
  const code = Number(response.code)
  return Number.isFinite(code) && code >= 200 && code < 300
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
      return validateTextRule(value, {
        label: 'Name',
        minLength: 2,
        messages: {
          required: 'Name is required',
          min: 'Name must be at least 2 characters',
        },
      })
    case 'user_gender':
      return validateTextRule(value, {
        label: 'Gender',
        messages: { required: 'Gender is required' },
      })
    case 'f_mgotra':
      return validateTextRule(value, {
        label: 'Gotra',
        messages: { required: 'Gotra is required' },
      })
    case 'f_mstate':
      return validateTextRule(value, {
        label: 'State',
        messages: { required: 'State is required' },
      })
    case 'user_mobile_number':
      return validateDigits(value, {
        length: 10,
        requiredMessage: 'Mobile Number is required',
        lengthMessage: 'Mobile Number must be exactly 10 digits',
        rejectRepeated: true,
        repeatedMessage: 'Invalid mobile number (repeated digits)',
      })
    case 'appli_email':
      return validatePattern(value, {
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        required: true,
        requiredMessage: 'Email Address is required',
        message: 'Enter a valid email address',
      })
    case 'f_mdob':
      return validateDateRule(value, {
        label: 'Date of Birth',
        futureMessage: 'Date of Birth cannot be in the future',
      })
    case 'user_qualification':
      return validateTextRule(value, {
        label: 'Qualification',
        messages: { required: 'Qualification is required' },
      })
    case 'user_proof_identification':
      return validateTextRule(value, {
        label: 'Proof Identification',
        messages: { required: 'Proof Identification is required' },
      })
    case 'user_pan_no':
      return validatePattern(value, {
        pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        required: true,
        requiredMessage: 'PAN No is required',
        message: 'Enter a valid PAN (e.g., ABCDE1234F)',
      })
    case 'father_name':
      return validateTextRule(value, {
        label: 'Father Name',
        minLength: 2,
        messages: {
          required: 'Father Name is required',
          min: 'Father name must be at least 2 characters',
        },
      })
    case 'f_mfdob':
      return validateDateRule(value, {
        label: "Father's Date of Birth",
        required: false,
        invalidMessage: 'Invalid date',
        futureMessage: "Father's Date of Birth cannot be in the future",
      })
    case 'father_mobile':
      return validateDigits(value, {
        length: 10,
        requiredMessage: "Father's Mobile No is required",
        lengthMessage: 'Enter a 10-digit mobile number',
        pattern: /^[6-9]\d{9}$/,
        patternMessage: 'Enter a 10-digit mobile number',
        rejectRepeated: true,
        repeatedMessage: 'Invalid mobile number (repeated digits)',
      })
    case 'native_place':
      return validateTextRule(value, {
        label: 'Native Place',
        minLength: 2,
        messages: {
          required: 'Native Place is required',
          min: 'Native Place must be at least 2 characters',
        },
      })
    case 'residential_add':
      return validateTextRule(value, {
        label: 'Residential Address',
        minLength: 3,
        messages: {
          required: 'Residential Address is required',
          min: 'Address must be at least 3 characters',
        },
      })
    case 'residential_landmark':
      return validateTextRule(value, {
        label: 'Residential Landmark',
        minLength: 2,
        messages: {
          required: 'Residential Landmark is required',
          min: 'Landmark must be at least 2 characters',
        },
      })
    case 'residential_city':
      return validateTextRule(value, {
        label: 'Residential City',
        minLength: 2,
        messages: {
          required: 'Residential City is required',
          min: 'City must be at least 2 characters',
        },
      })
    case 'residential_pin':
      return validatePattern(value, {
        pattern: /^[1-9][0-9]{5}$/,
        requiredMessage: 'Residential Pincode is required',
        message: 'Enter a valid 6-digit pincode (first digit cannot be 0)',
      })
    case 'whats_app':
      return validateDigits(value, {
        length: 10,
        requiredMessage: 'WhatsApp number is required',
        lengthMessage: 'WhatsApp number must be 10 digits',
      })
    case 'user_resident_to_bang_since':
      return validateYear(value, {
        min: 1900,
        max: currentYear,
        requiredMessage: 'Resident in Bangalore since (Year) is required',
        rangeMessage: `Enter a valid year (1900 - ${currentYear})`,
      })
    case 'f_mintroby':
      return validateTextRule(value, {
        label: 'Introduced By (Member Name)',
        minLength: 2,
        messages: {
          required: 'Introduced By (Member Name) is required',
          min: 'Introducer name must be at least 2 characters',
        },
      })
    case 'f_mmemno':
      return validateTextRule(value, {
        label: 'Membership No. of Introducer',
        messages: { required: 'Membership No. of Introducer is required' },
      })
    case 'f_mintrophone':
      return validateDigits(value, {
        length: 10,
        requiredMessage: 'Phone No. of Introducer is required',
        lengthMessage: 'Phone No. of Introducer must be 10 digits',
      })
    case 'f_mintroadd':
      return validateTextRule(value, {
        label: 'Address of Introducer',
        minLength: 3,
        messages: {
          required: 'Address of Introducer is required',
          min: 'Address must be at least 3 characters',
        },
      })
    case 'married':
    case 'donate_blood':
    case 'mailaddress':
    case 'f_motherorga':
    case 'f_mblood':
    case 'office_add':
    case 'office_landmark':
    case 'office_city':
    case 'office_pin':
    case 'office_phone':
    case 'priceaga':
      return undefined
    case 'spouse_name':
      if (values.married !== 'Yes') return undefined
      return undefined
    case 'spouse_mobile':
      if (values.married !== 'Yes') return undefined
      if (value && !/^[6-9]\d{9}$/.test(value))
        return 'Enter a 10-digit mobile number starting with 6-9'
      return undefined
    case 'spouse_dob':
      if (values.married !== 'Yes') return undefined
      if (value && new Date(value) > new Date()) return 'Date of Birth cannot be in the future'
      return undefined
    case 'f_mannidate':
      if (values.married !== 'Yes') return undefined
      if (value && new Date(value) > new Date())
        return 'Anniversary date cannot be in the future'
      return undefined
    case 'org_name':
      if (values.f_motherorga !== 'Yes') return undefined
      if (!value.trim()) return 'Organization Name is required'
      return undefined
    case 'org_type':
      if (values.f_motherorga !== 'Yes') return undefined
      if (!value.trim()) return 'Organization Type is required'
      return undefined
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
