/** Session + data shapes for the CRM portal (field names from ask-new-crm). */

export interface CrmSessionUser {
  name: string
  user_type_id: string
  agrawal_image?: string
}

export interface CrmSession {
  token: string
  user: CrmSessionUser
}

export interface CrmLoginResponse {
  code?: number | string
  msg?: string
  message?: string
  UserInfo?: {
    token: string
    user: CrmSessionUser
  }
}

export interface CrmApiMessage {
  code?: number | string
  msg?: string
  message?: string
}

export type CrmListKind = 'life' | 'patron' | 'new' | 'pending'

/** Member record returned by the CRM member/list endpoints. */
export interface CrmMember {
  id?: number | string
  name?: string
  user_mid?: string
  user_gender?: string
  gotra?: string
  state?: string
  user_dob?: string
  user_blood?: string
  user_qualification?: string
  user_mobile_number?: string
  whats_app?: string
  email?: string
  user_proof_identification?: string
  user_pan_no?: string
  native_place?: string
  married?: string
  f_mannidate?: string
  anniversary_date?: string
  spouse_name?: string
  spouse_mobile?: string
  spouse_dob?: string
  spouse_blood_group?: string
  spouse_qualification?: string
  father_name?: string
  father_dob?: string
  father_mobile?: string
  residential_add?: string
  residential_landmark?: string
  residential_city?: string
  residential_pin?: string
  user_resident_to_bang_since?: string
  office_add?: string
  office_landmark?: string
  office_city?: string
  office_pin?: string
  office_phone?: string
  f_motherorga?: string
  org_name?: string
  org_type?: string
  org_product?: string
  f_mintroby?: string
  f_mmemno?: string
  f_mintrophone?: string
  f_mintroadd?: string
  donate_blood?: string
  mailaddress?: string
  priceaga?: string
  member_type?: string
  reg_date?: string
  agrawal_image?: string
  user_proof_doc?: string
  [key: string]: unknown
}

export interface CrmFamilyMember {
  id?: number | string
  family_member_name?: string
  family_member_gender?: string
  family_member_dob?: string
  family_member_relation?: string
  family_member_qualification?: string
  family_member_occupation?: string
  [key: string]: unknown
}

export interface CrmMemberView {
  member: CrmMember
  family: CrmFamilyMember[]
}

export interface CrmMidData {
  member: CrmMember | null
  suggestedMid: string
}

export interface CrmEvent {
  event_name?: string
  event_des?: string
  event_date?: string
  event_time?: string
  event_address?: string
  event_image?: string
}

export interface CrmFiles {
  profileImage: File | null
  documentProof: File | null
}

export type MemberFieldErrors = Partial<Record<string, string>>

export interface FamilyMemberDraft {
  family_member_name: string
  family_member_relation: string
  family_member_gender: string
  family_member_dob: string
  family_member_qualification: string
  family_member_occupation: string
}
