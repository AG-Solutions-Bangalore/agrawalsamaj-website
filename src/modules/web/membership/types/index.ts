/**
 * Register form state fields — names match the CRM API payload fields used by
 * the reference `ask-new-crm` Register form.
 */
export interface RegisterFormValues {
  appli_name: string
  user_gender: string
  user_mobile_number: string
  user_qualification: string
  user_proof_identification: string
  appli_email: string
  f_mgotra: string
  f_mdob: string
  f_mblood: string
  f_mstate: string
  native_place: string
  residential_add: string
  residential_landmark: string
  residential_city: string
  residential_pin: string
  office_add: string
  office_landmark: string
  office_city: string
  office_pin: string
  office_phone: string
  mailaddress: string
  donate_blood: string
  whats_app: string
  user_resident_to_bang_since: string
  married: string
  f_mannidate: string
  spouse_name: string
  user_pan_no: string
  spouse_mobile: string
  spouse_dob: string
  f_mfdob: string
  father_name: string
  father_mobile: string
  f_mintroby: string
  f_mmemno: string
  f_mintrophone: string
  f_mintroadd: string
  f_motherorga: string
  org_name: string
  org_type: string
  priceaga: string
}

export type RegisterFieldName = keyof RegisterFormValues
export type RegisterFileField = 'document_proof' | 'profile_image'
export type RegisterFieldErrors = Partial<Record<RegisterFieldName | RegisterFileField, string>>

export interface RegisterFiles {
  profileImage: File | null
  documentProof: File | null
}

export interface GotraOption {
  gotra_name: string
}

export interface StateOption {
  state_name: string
}

/** Response shape used by `web-registerotp` and `web-insert-register`. */
export interface RegisterApiResponse {
  code?: number | string
  msg?: string
  message?: string
}

export interface OtpRequestPayload {
  appli_mno: string
}
