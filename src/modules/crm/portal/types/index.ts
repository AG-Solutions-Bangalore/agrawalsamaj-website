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
  amount_num?: string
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
  imageUrls?: CrmImageUrlEntry[]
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

// ---------------------------------------------------------------------------
// Website content (vv-studio CRM endpoints)
// ---------------------------------------------------------------------------

export type CrmContentKind =
  | 'blog'
  | 'client'
  | 'gallery'
  | 'testimonial'
  | 'faq'
  | 'category'

export interface CrmImageUrlEntry {
  image_for: string
  image_url: string
}

export interface CrmCategory {
  id?: number | string
  category_name?: string
  category_status?: string
  [key: string]: unknown
}

export interface CrmBlog {
  id?: number | string
  blog_title?: string
  blog_slug?: string
  blog_short_description?: string
  blog_description?: string
  blog_categories_ids?: string | number[] | unknown
  blog_banner_image?: string
  blog_banner_image_alt?: string
  blog_meta_keywords?: string
  blog_status?: string
  blog_index?: string | number
  blog_front?: string
  blog_featured?: string
  blog_created_date?: string
  categories?: Array<{ category_name?: string }> | string
  [key: string]: unknown
}

export interface CrmClient {
  id?: number | string
  clients_name?: string
  clients_image?: string
  clients_status?: string
  [key: string]: unknown
}

export interface CrmGalleryItem {
  id?: number | string
  gallery_image?: string
  gallery_status?: string
  [key: string]: unknown
}

export interface CrmTestimonial {
  id?: number | string
  testimonial_for?: string
  testimonial_client_name?: string
  testimonial_description?: string
  testimonial_rating?: string | number
  testimonial_status?: string
  [key: string]: unknown
}

export interface CrmFaqSub {
  id?: number | string
  faq_heading?: string
  faq_que?: string
  faq_ans?: string
  faq_status?: string
  faq_sort?: string | number
  [key: string]: unknown
}

export interface CrmFaqGroup {
  id?: number | string
  faq_for?: string
  faq_status?: string
  subs?: CrmFaqSub[]
  [key: string]: unknown
}

export interface CrmContentList<T> {
  items: T[]
  imageUrls: CrmImageUrlEntry[]
}

export interface CrmContentOption {
  value: string
  label: string
}

export interface CrmBlogFormValues {
  blog_title: string
  blog_slug: string
  blog_short_description: string
  blog_description: string
  blog_categories_ids: string
  blog_banner_image: File | null
  blog_banner_image_alt: string
  blog_meta_keywords: string
  blog_status: string
  blog_index: string
  blog_front: string
  blog_featured: string
}

export interface CrmCategoryFormValues {
  category_name: string
  category_status: string
}

export interface CrmClientFormValues {
  clients_name: string
  clients_image: File | null
  clients_status: string
}

export interface CrmGalleryFormValues {
  gallery_images: File[]
  gallery_status: string
}

export interface CrmTestimonialFormValues {
  testimonial_for: string
  testimonial_client_name: string
  testimonial_description: string
  testimonial_rating: string
  testimonial_status: string
}

export interface CrmFaqSubFormValues {
  id?: number | string
  faq_sort: string
  faq_for: string
  faq_heading: string
  faq_que: string
  faq_ans: string
  faq_status: string
}

export interface CrmFaqFormValues {
  faq_for: string
  faq_status: string
  subs: CrmFaqSubFormValues[]
}

// ---------------------------------------------------------------------------
// Trade Fair stall bookings
// ---------------------------------------------------------------------------

export const CRM_BOOKING_STATUSES = ['Pending', 'Hold', 'Approved', 'Cancel'] as const
export type CrmBookingStatus = (typeof CRM_BOOKING_STATUSES)[number]

export interface CrmBooking {
  id?: number | string
  year?: string
  event_no?: string | number
  firm_name?: string
  address?: string
  contact_name?: string
  contact_mobile?: string
  contact_email?: string
  booking_stall?: string
  booking_stall_size?: string
  booking_amount?: number | string
  remarks?: string
  booking_status?: CrmBookingStatus | string
  created_by?: string
  updated_by?: string | null
  created_at?: string
  updated_at?: string
  [key: string]: unknown
}

export interface CrmBookingFormValues {
  firm_name: string
  address: string
  contact_name: string
  contact_mobile: string
  contact_email: string
  booking_stall: string
  booking_amount: string
  remarks: string
  booking_status: CrmBookingStatus
}

export type CrmBookingFieldErrors = Partial<Record<keyof CrmBookingFormValues, string>>
