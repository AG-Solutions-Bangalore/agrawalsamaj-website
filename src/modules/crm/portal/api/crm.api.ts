import {
  apiBlob,
  apiPost,
  apiRequest,
  ApiError,
} from '@/lib/http-client'
import { createJsonStore } from '@/lib/local-store'
import { validateDateRule, validatePattern } from '@/lib/validation'
import { API_CONFIG, ROUTES } from '@/constants'
import type {
  CrmApiMessage,
  CrmEvent,
  CrmFamilyMember,
  CrmFiles,
  CrmImageUrlEntry,
  CrmListKind,
  CrmLoginResponse,
  CrmMember,
  CrmMemberView,
  CrmMidData,
  CrmSession,
  FamilyMemberDraft,
  MemberFieldErrors,
} from '../types'

/** Endpoints copied verbatim from the reference CRM `WEB_API` constants. */
export const CRM_ENDPOINTS = {
  checkStatus: 'web-check-status',
  checkMobileNo: 'web-check-mobile-no',
  login: 'web-login',
  fetchGotra: 'fetch-web-gotra',
  fetchState: 'fetch-web-state',
  fetchFamilyMember: 'fetch-web-family-member',
  fetchFamilyMemberView: (id: string | number) => `fetch-web-family-member-view/${id}`,
  fetchPatronMembers: 'fetch-web-patron-members',
  fetchLifeTimeMembers: 'fetch-web-life-time-members',
  fetchNewRegister: 'fetch-web-new-register',
  fetchPendingMid: 'fetch-web-pending-mid',
  updateRegisterAdmin: (id: string | number) => `update-web-register-admin/${id}`,
  updateMemberAdmin: (id: string | number) => `update-web-register-admin/${id}?_method=PUT`,
  fetchMemberData: (id: string | number) => `fetch-web-member-data/${id}`,
  updateMid: (id: string | number) => `update-web-mid/${id}`,
  createFamilyMember: 'create-web-family-member',
  fetchFamilyMemberData: (id: string | number) => `fetch-web-family-member-data/${id}`,
  updateFamilyMember: (id: string | number) => `update-web-family-member/${id}`,
  downloadSummaryReport: 'download-summary-report',
  downloadFullReport: 'download-full-report',
  fetchProfile: 'fetch-web-register-user-edit',
  updateProfile: 'update-web-register?_method=PUT',
  fetchMahilaEvents: 'fetch-web-events/mahila',
  fetchSamajEvents: 'fetch-web-events/samaj',
} as const

const LIST_CONFIG: Record<
  CrmListKind,
  { endpoint: string; key: string }
> = {
  life: { endpoint: CRM_ENDPOINTS.fetchLifeTimeMembers, key: 'life_member' },
  patron: { endpoint: CRM_ENDPOINTS.fetchPatronMembers, key: 'patron_member' },
  new: { endpoint: CRM_ENDPOINTS.fetchNewRegister, key: 'new_register' },
  pending: { endpoint: CRM_ENDPOINTS.fetchPendingMid, key: 'pending_mid' },
}

// ---------------------------------------------------------------------------
// Session (persisted through this module's own `ask:` key)
// ---------------------------------------------------------------------------

const sessionStore = createJsonStore<CrmSession | null>('crm/session', null)

let cachedSession: CrmSession | null | undefined

export function getCrmSession(): CrmSession | null {
  if (cachedSession === undefined) cachedSession = sessionStore.read()
  return cachedSession
}

function setCrmSession(session: CrmSession): void {
  cachedSession = session
  sessionStore.write(session)
}

export function clearCrmSession(): void {
  cachedSession = null
  sessionStore.reset()
}

/** `user_type_id` 2/3 are admin roles in the reference CRM; 3 can assign MIDs. */
export function isCrmAdmin(session: CrmSession | null): boolean {
  return session?.user.user_type_id === '2' || session?.user.user_type_id === '3'
}

export function isCrmSuperAdmin(session: CrmSession | null): boolean {
  return session?.user.user_type_id === '3'
}

// ---------------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------------

function isSuccessCode(code: unknown): boolean {
  const numeric = Number(code)
  return Number.isFinite(numeric) && numeric >= 200 && numeric < 300
}

function readMessage(body: CrmApiMessage | null | undefined, fallback: string): string {
  if (!body) return fallback
  if (typeof body.msg === 'string' && body.msg.trim()) return body.msg.trim()
  if (typeof body.message === 'string' && body.message.trim()) return body.message.trim()
  return fallback
}

export async function crmRequest<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
  const session = getCrmSession()
  if (!session) {
    throw new ApiError('Please log in to continue.', 401, endpoint)
  }

  try {
    return await apiRequest<T>(endpoint, {
      ...init,
      headers: {
        ...init.headers,
        Authorization: `Bearer ${session.token}`,
      },
    })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearCrmSession()
      if (
        typeof window !== 'undefined' &&
        window.location.pathname !== ROUTES.login
      ) {
        window.location.assign(ROUTES.login)
      }
    }
    throw error
  }
}

/** Authenticated GET against the CRM API with the active session token. */
export function crmGet<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
  return crmRequest<T>(endpoint, { ...init, method: 'GET' })
}

function crmPut<T>(endpoint: string, payload: unknown): Promise<T> {
  return crmRequest<T>(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

function unwrap<T extends Record<string, unknown>>(response: T): T & { data?: T } {
  return response as T & { data?: T }
}

// ---------------------------------------------------------------------------
// Auth (public)
// ---------------------------------------------------------------------------

export async function checkRegisteredMobile(username: string): Promise<void> {
  const body = await apiPost<CrmApiMessage, { username: string }>(
    CRM_ENDPOINTS.checkMobileNo,
    { username },
  )
  if (body?.code === 400 || body?.code === '400') {
    throw new ApiError('Mobile No is not Registered', 400, CRM_ENDPOINTS.checkMobileNo)
  }
}

export async function crmLogin(username: string, password: string): Promise<CrmSession> {
  const body = await apiPost<CrmLoginResponse, { username: string; password: string }>(
    CRM_ENDPOINTS.login,
    { username, password },
  )
  const info = body?.UserInfo
  if (!info?.token) {
    const message = readMessage(body, 'Invalid OTP')
    // The API answers with code 402 / "User is inactive." for a registered
    // member whose membership has not been activated by the Samaj office yet.
    if (Number(body?.code) === 402 || /inactive/i.test(message)) {
      throw new ApiError(
        'Your account is not active yet. Please contact the Samaj office to activate your membership.',
        403,
        CRM_ENDPOINTS.login,
      )
    }
    throw new ApiError(message, 400, CRM_ENDPOINTS.login)
  }
  const session: CrmSession = {
    token: info.token,
    user: {
      name: info.user?.name ?? '',
      user_type_id: String(info.user?.user_type_id ?? ''),
      agrawal_image: info.user?.agrawal_image,
    },
  }
  setCrmSession(session)
  return session
}

// ---------------------------------------------------------------------------
// Shared option lists
// ---------------------------------------------------------------------------

export async function fetchCrmGotras(): Promise<string[]> {
  const response = await crmRequest<
    { gotradata?: Array<{ gotra_name?: string }>; data?: Array<{ gotra_name?: string }> }
  >(CRM_ENDPOINTS.fetchGotra, { method: 'GET' })
  const list = response.gotradata ?? response.data ?? []
  return list
    .map((item) => item?.gotra_name)
    .filter((name): name is string => Boolean(name))
}

export async function fetchCrmStates(): Promise<string[]> {
  const response = await crmRequest<
    { statedata?: Array<{ state_name?: string }>; data?: Array<{ state_name?: string }> }
  >(CRM_ENDPOINTS.fetchState, { method: 'GET' })
  const list = response.statedata ?? response.data ?? []
  return list
    .map((item) => item?.state_name)
    .filter((name): name is string => Boolean(name))
}

// ---------------------------------------------------------------------------
// Member lists + member view
// ---------------------------------------------------------------------------

type ListResponse = Record<string, unknown> & { data?: Record<string, unknown> }

export async function fetchCrmMemberList(kind: CrmListKind): Promise<CrmMember[]> {
  const { endpoint, key } = LIST_CONFIG[kind]
  const response = await crmRequest<ListResponse>(endpoint, { method: 'GET' })
  const raw = response as Record<string, unknown>
  const data = raw.data
  // Some live endpoints return the rows directly under `data: [...]`.
  if (Array.isArray(data)) return data as CrmMember[]
  const scope = (data && typeof data === 'object' ? data : raw) as Record<string, unknown>
  if (Array.isArray(scope[key])) return scope[key] as CrmMember[]
  if (Array.isArray(raw[key])) return raw[key] as CrmMember[]
  // Last resort: the first array value found in the scope or root.
  for (const value of [...Object.values(scope), ...Object.values(raw)]) {
    if (Array.isArray(value)) return value as CrmMember[]
  }
  return []
}

export async function fetchCrmMemberView(
  id: string | number,
): Promise<CrmMemberView> {
  const response = await crmRequest<ListResponse>(
    CRM_ENDPOINTS.fetchFamilyMemberView(id),
    { method: 'GET' },
  )
  const raw = response as Record<string, unknown>
  const data = raw.data
  let member: CrmMember = {}
  if (Array.isArray(data)) {
    member = (data[0] ?? {}) as CrmMember
  } else if (data && typeof data === 'object') {
    const scope = data as Record<string, unknown>
    const nested = (scope.userdata ?? scope.member_data) as Record<string, unknown> | undefined
    member = (nested && typeof nested === 'object' ? nested : scope) as CrmMember
  } else if (typeof raw.id !== 'undefined' || typeof raw.name !== 'undefined') {
    member = raw as CrmMember
  }
  const familyRaw =
    raw.familydata ??
    (data && typeof data === 'object' && !Array.isArray(data)
      ? (data as Record<string, unknown>).familydata
      : undefined)
  const imageUrls = Array.isArray(raw.image_url)
    ? (raw.image_url as CrmImageUrlEntry[])
    : []
  return {
    member,
    family: Array.isArray(familyRaw) ? (familyRaw as CrmFamilyMember[]) : [],
    imageUrls,
  }
}

export async function updateCrmMember(
  id: string | number,
  member: CrmMember,
  files: CrmFiles,
): Promise<void> {
  const data = new FormData()
  const skipped = new Set(['id', 'agrawal_image', 'user_proof_doc'])
  Object.entries(member).forEach(([key, rawValue]) => {
    if (skipped.has(key)) return
    if (rawValue === null || rawValue === undefined || rawValue === '') return
    if (typeof rawValue === 'object') return
    data.append(key, String(rawValue))
  })
  if (files.profileImage) data.append('agrawal_image', files.profileImage)
  if (files.documentProof) data.append('user_proof_doc', files.documentProof)

  const response = await crmRequest<CrmApiMessage>(CRM_ENDPOINTS.updateMemberAdmin(id), {
    method: 'POST',
    body: data,
  })
  if (!isSuccessCode(response?.code)) {
    throw new ApiError(readMessage(response, 'Update failed'), 400, CRM_ENDPOINTS.updateMemberAdmin(id))
  }
}

// ---------------------------------------------------------------------------
// MID assignment
// ---------------------------------------------------------------------------

export async function fetchCrmMidData(id: string | number): Promise<CrmMidData> {
  const response = await crmRequest<ListResponse>(CRM_ENDPOINTS.fetchMemberData(id), {
    method: 'GET',
  })
  const raw = response as Record<string, unknown>
  const data = raw.data
  let member: CrmMember | null = null
  if (Array.isArray(data)) {
    member = (data[0] ?? null) as CrmMember | null
  } else if (data && typeof data === 'object') {
    const scope = data as Record<string, unknown>
    const nested = (scope.member_data ?? scope.userdata) as
      | Record<string, unknown>
      | undefined
    member = (nested && typeof nested === 'object' ? nested : scope) as CrmMember
  } else if (typeof raw.id !== 'undefined' || typeof raw.name !== 'undefined') {
    member = raw as CrmMember
  } else if (raw.member_data && typeof raw.member_data === 'object') {
    member = raw.member_data as CrmMember
  }

  const scope =
    data && typeof data === 'object' && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {}
  const newMid = (raw.new_mid ?? scope.new_mid) as
    | { user_mid?: string | number; numid?: string | number }
    | undefined
  const lastMid = Number.parseInt(String(newMid?.numid ?? newMid?.user_mid ?? 0), 10)
  return {
    member,
    suggestedMid: String((Number.isFinite(lastMid) ? lastMid : 0) + 1),
  }
}

export interface AssignMidPayload {
  user_mid: string
  mtype: string | undefined
  amount_num: string
}

export async function assignCrmMid(
  id: string | number,
  payload: AssignMidPayload,
): Promise<void> {
  const response = await crmPut<CrmApiMessage>(CRM_ENDPOINTS.updateMid(id), payload)
  if (!isSuccessCode(response?.code)) {
    throw new ApiError(readMessage(response, 'Assignment failed'), 400, CRM_ENDPOINTS.updateMid(id))
  }
}

// ---------------------------------------------------------------------------
// Family members
// ---------------------------------------------------------------------------

export async function fetchCrmFamilyMembers(): Promise<CrmFamilyMember[]> {
  const response = await crmRequest<ListResponse>(CRM_ENDPOINTS.fetchFamilyMember, {
    method: 'GET',
  })
  const raw = response as Record<string, unknown>
  const data = raw.data
  // Live endpoint returns the rows directly under `data: [...]`.
  if (Array.isArray(data)) return data as CrmFamilyMember[]
  const scope = (data && typeof data === 'object' ? data : raw) as Record<string, unknown>
  if (Array.isArray(scope.familydata)) return scope.familydata as CrmFamilyMember[]
  if (Array.isArray(raw.familydata)) return raw.familydata as CrmFamilyMember[]
  for (const value of [...Object.values(scope), ...Object.values(raw)]) {
    if (Array.isArray(value)) return value as CrmFamilyMember[]
  }
  return []
}

export async function fetchCrmFamilyMember(
  id: string | number,
): Promise<CrmFamilyMember> {
  const response = await crmRequest<ListResponse>(
    CRM_ENDPOINTS.fetchFamilyMemberData(id),
    { method: 'GET' },
  )
  const raw = response as Record<string, unknown>
  const data = raw.data
  if (Array.isArray(data)) return (data[0] ?? {}) as CrmFamilyMember
  if (data && typeof data === 'object') {
    const scope = data as Record<string, unknown>
    const nested = scope.familydata
    if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
      return nested as CrmFamilyMember
    }
    return scope as CrmFamilyMember
  }
  if (raw.familydata && typeof raw.familydata === 'object') {
    return raw.familydata as CrmFamilyMember
  }
  return {}
}

export async function createCrmFamilyMembers(
  members: FamilyMemberDraft[],
): Promise<void> {
  const response = await crmRequest<CrmApiMessage>(CRM_ENDPOINTS.createFamilyMember, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      no_of_family: members.length,
      userfamily_sub_data: members,
    }),
  })
  if (!isSuccessCode(response?.code)) {
    throw new ApiError(
      readMessage(response, 'Failed to add family member(s)'),
      400,
      CRM_ENDPOINTS.createFamilyMember,
    )
  }
}

export async function updateCrmFamilyMember(
  id: string | number,
  member: CrmFamilyMember,
): Promise<void> {
  const response = await crmPut<CrmApiMessage>(CRM_ENDPOINTS.updateFamilyMember(id), member)
  if (!isSuccessCode(response?.code)) {
    throw new ApiError(readMessage(response, 'Update failed'), 400, CRM_ENDPOINTS.updateFamilyMember(id))
  }
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export async function fetchCrmProfile(): Promise<CrmMember> {
  const response = await crmRequest<ListResponse>(CRM_ENDPOINTS.fetchProfile, {
    method: 'GET',
  })
  const scope = (unwrap(response).data ?? response) as Record<string, unknown>
  // Live `fetch-web-register-user-edit` returns user fields directly under
  // `data` (with a sibling `image_url` array); older/reference shapes nested
  // them under `data.userdata`, so support both.
  const nested = scope?.userdata as Record<string, unknown> | undefined
  if (nested && typeof nested === 'object') return nested as CrmMember
  return (scope ?? {}) as CrmMember
}

export async function updateCrmProfile(
  member: CrmMember,
  files: CrmFiles,
): Promise<void> {
  const data = new FormData()
  const append = (key: string, value: unknown) => {
    data.append(key, value === null || value === undefined ? '' : String(value))
  }

  // Explicit mapping mirroring the reference Profile.jsx update payload.
  append('appli_name', member.name)
  append('user_gender', member.user_gender)
  append('user_mobile_number', member.user_mobile_number)
  append('user_qualification', member.user_qualification)
  append('user_proof_identification', member.user_proof_identification)
  append('email', member.email)
  append('f_mgotra', member.gotra)
  append('f_mdob', member.user_dob)
  append('f_mblood', member.user_blood)
  append('f_mstate', member.state)
  if (files.profileImage) data.append('agrawal_images', files.profileImage)
  if (files.documentProof) data.append('user_proof_docs', files.documentProof)
  append('married', member.married)
  append('f_mannidate', member.f_mannidate)
  append('spouse_name', member.spouse_name)
  append('user_pan_no', member.user_pan_no)
  append('spouse_mobile', member.spouse_mobile)
  append('spouse_dob', member.spouse_dob)
  append('spouse_blood_group', member.spouse_blood_group)
  append('spouse_qualification', member.spouse_qualification)
  append('father_name', member.father_name)
  append('father_mobile', member.father_mobile)
  append('father_dob', member.father_dob)
  append('native_place', member.native_place)
  append('residential_add', member.residential_add)
  append('residential_landmark', member.residential_landmark)
  append('residential_city', member.residential_city)
  append('residential_pin', member.residential_pin)
  append('office_add', member.office_add)
  append('office_landmark', member.office_landmark)
  append('office_city', member.office_city)
  append('office_pin', member.office_pin)
  append('office_phone', member.office_phone)
  append('mailaddress', member.mailaddress)
  append('user_resident_to_bang_since', member.user_resident_to_bang_since)
  append('donate_blood', member.donate_blood)
  append('whats_app', member.whats_app)
  append('f_mintroby', member.f_mintroby)
  append('f_mmemno', member.f_mmemno)
  append('f_mintrophone', member.f_mintrophone)
  append('f_mintroadd', member.f_mintroadd)
  append('f_motherorga', member.f_motherorga)
  append('org_name', member.org_name)
  append('org_type', member.org_type)
  append('org_product', member.org_product)

  const response = await crmRequest<CrmApiMessage>(CRM_ENDPOINTS.updateProfile, {
    method: 'POST',
    body: data,
  })
  if (!isSuccessCode(response?.code)) {
    throw new ApiError(readMessage(response, 'Update failed'), 400, CRM_ENDPOINTS.updateProfile)
  }
}

// ---------------------------------------------------------------------------
// Reports + events
// ---------------------------------------------------------------------------

export async function downloadCrmReport(
  kind: 'summary' | 'full',
  fileName: string,
): Promise<void> {
  const session = getCrmSession()
  if (!session) {
    throw new ApiError('Please log in to continue.', 401, CRM_ENDPOINTS.downloadSummaryReport)
  }
  const endpoint =
    kind === 'summary' ? CRM_ENDPOINTS.downloadSummaryReport : CRM_ENDPOINTS.downloadFullReport
  try {
    const blob = await apiBlob(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.token}`,
        'Content-Type': 'application/json',
      },
      body: '{}',
    })
    if (typeof window === 'undefined') return
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', fileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearCrmSession()
      if (window.location.pathname !== ROUTES.login) window.location.assign(ROUTES.login)
    }
    throw error
  }
}

export async function fetchCrmEvents(category: 'mahila' | 'samaj'): Promise<CrmEvent[]> {
  const endpoint =
    category === 'mahila' ? CRM_ENDPOINTS.fetchMahilaEvents : CRM_ENDPOINTS.fetchSamajEvents
  const response = await crmRequest<ListResponse>(endpoint, { method: 'GET' })
  const raw = response as Record<string, unknown>
  const data = raw.data
  // Live endpoint returns the rows directly under `data: [...]`.
  if (Array.isArray(data)) return data as CrmEvent[]
  const scope = (data && typeof data === 'object' ? data : raw) as Record<string, unknown>
  if (Array.isArray(scope.eventsdata)) return scope.eventsdata as CrmEvent[]
  if (Array.isArray(raw.eventsdata)) return raw.eventsdata as CrmEvent[]
  for (const value of [...Object.values(scope), ...Object.values(raw)]) {
    if (Array.isArray(value)) return value as CrmEvent[]
  }
  return []
}

const NON_IMAGE_EVENT_FILE = /\.(zip|rar|7z|tar|gz|pdf|docx?|xlsx?|pptx?|mp4|mov|avi|mkv)$/i

export function crmEventImageUrl(fileName: string | undefined): string | undefined {
  const trimmed = fileName?.trim()
  if (!trimmed) return undefined
  if (NON_IMAGE_EVENT_FILE.test(trimmed.split(/[?#]/)[0])) return undefined
  if (/^https?:\/\//i.test(trimmed)) return encodeURI(trimmed)
  return `${API_CONFIG.crmEventImagesUrl}${encodeURIComponent(trimmed)}`
}

// ---------------------------------------------------------------------------
// Form helpers
// ---------------------------------------------------------------------------

/** Normalizes API date strings into the `YYYY-MM-DD` value a date input needs. */
export function toDateInput(value: unknown): string {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed.length >= 10 ? trimmed.slice(0, 10) : trimmed
}

export function normalizeMemberForForm(member: CrmMember): CrmMember {
  return {
    ...member,
    user_dob: toDateInput(member.user_dob),
    spouse_dob: toDateInput(member.spouse_dob),
    father_dob: toDateInput(member.father_dob),
    f_mannidate: toDateInput(member.f_mannidate ?? member.anniversary_date),
  }
}

/**
 * Admin member edit validation, exactly as `MemberEdit.jsx`:
 * a 10-digit mobile number is required and the PAN is checked only when filled.
 */
export function validateMemberEditDraft(member: CrmMember): MemberFieldErrors {
  const errors: MemberFieldErrors = {}
  if (!/^[0-9]{10}$/.test(member.user_mobile_number ?? '')) {
    errors.user_mobile_number = 'Invalid mobile number'
  }
  if (
    (member.user_pan_no ?? '').trim() &&
    !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(member.user_pan_no ?? '')
  ) {
    errors.user_pan_no = 'Invalid PAN number'
  }
  return errors
}

/**
 * Required fields for the member's own profile page, matching the reference
 * `Profile.jsx` form (`required` fields marked with `*` there).
 */
const PROFILE_REQUIRED_FIELDS: Array<{ key: keyof CrmMember; label: string }> = [
  { key: 'name', label: 'Full Name' },
  { key: 'user_gender', label: 'Gender' },
  { key: 'gotra', label: 'Gotra' },
  { key: 'state', label: 'State' },
  { key: 'user_mobile_number', label: 'Mobile No' },
  { key: 'email', label: 'Email ID' },
  { key: 'user_dob', label: 'DOB' },
  { key: 'user_qualification', label: 'Qualification' },
  { key: 'user_proof_identification', label: 'ID Proof Type' },
  { key: 'user_pan_no', label: 'PAN No' },
  { key: 'married', label: 'Are you Married' },
  { key: 'father_name', label: 'Father Name' },
  { key: 'father_mobile', label: 'Father Mobile No' },
  { key: 'native_place', label: 'Native Place' },
  { key: 'residential_add', label: 'Residential Address' },
  { key: 'residential_landmark', label: 'Landmark' },
  { key: 'residential_city', label: 'City' },
  { key: 'residential_pin', label: 'Pin Code' },
  { key: 'whats_app', label: 'WhatsApp No' },
  { key: 'mailaddress', label: 'Mail Address' },
  { key: 'user_resident_to_bang_since', label: 'Since in Bangalore (Year)' },
  { key: 'donate_blood', label: 'Donate Blood?' },
  { key: 'f_mintroby', label: 'Introduced By' },
  { key: 'f_mmemno', label: 'Membership No of Introducer' },
  { key: 'f_mintrophone', label: 'Phone No of Introducer' },
  { key: 'f_mintroadd', label: 'Address of Introducer' },
  { key: 'f_motherorga', label: 'Member of any other organisation' },
]

export function validateMemberProfileDraft(member: CrmMember): MemberFieldErrors {
  const errors: MemberFieldErrors = {}
  for (const field of PROFILE_REQUIRED_FIELDS) {
    const value = member[field.key]
    if (value === null || value === undefined || String(value).trim() === '') {
      errors[field.key as string] = `${field.label} is required`
    }
  }

  // Reference `Profile.jsx` relies on HTML `required` + `type="email"` +
  // `type="date"` only: no PAN/pincode/mobile-length/spouse-required rules.
  const emailError = validatePattern(member.email ?? '', {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    required: false,
    message: 'Enter a valid email address',
  })
  if (!errors.email && emailError) errors.email = emailError

  const dobError = validateDateRule(member.user_dob ?? '', { label: 'DOB', allowFuture: true })
  if (!errors.user_dob && dobError) errors.user_dob = dobError
  return errors
}
