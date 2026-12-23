import { ApiError } from '@/lib/http-client'
import {
  normalizeEmail,
  normalizeMobile,
  normalizeName,
  validateEmail,
  validateMobile,
  validateText,
} from '@/lib/validation'
import { crmGet, crmRequest } from './crm.api'
import {
  CRM_BOOKING_STATUSES,
  type CrmBooking,
  type CrmBookingFieldErrors,
  type CrmBookingFormValues,
  type CrmBookingStatus,
} from '../types'

export const CRM_BOOKING_ENDPOINTS = {
  list: 'booking',
  detail: (id: string | number) => `booking/${id}`,
  update: (id: string | number) => `booking/${id}`,
  updateStatus: (id: string | number) => `bookings/${id}/status`,
  remove: (id: string | number) => `booking/${id}`,
} as const

export interface CrmBookingQuery {
  search?: string
  status?: string
  year?: string
  page?: number
  per_page?: number
}

export interface CrmBookingPage {
  items: CrmBooking[]
  currentPage: number
  lastPage: number
  perPage: number
  total: number
}

type UnknownRecord = Record<string, unknown>

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

function extractBookingPage(payload: unknown): CrmBookingPage {
  if (Array.isArray(payload)) {
    return {
      items: payload as CrmBooking[],
      currentPage: 1,
      lastPage: 1,
      perPage: payload.length || 10,
      total: payload.length,
    }
  }
  const root = (payload ?? {}) as UnknownRecord
  const data = root.data
  if (Array.isArray(data)) {
    return {
      items: data as CrmBooking[],
      currentPage: 1,
      lastPage: 1,
      perPage: data.length || 10,
      total: data.length,
    }
  }
  if (data && typeof data === 'object') {
    const nested = data as UnknownRecord
    if (Array.isArray(nested.data)) {
      const items = nested.data as CrmBooking[]
      const currentPage = Number(nested.current_page) || 1
      const lastPage = Number(nested.last_page) || 1
      const perPage = Number(nested.per_page) || 10
      const total =
        nested.total !== undefined && nested.total !== null
          ? Number(nested.total)
          : items.length
      return { items, currentPage, lastPage, perPage, total }
    }
  }
  for (const key of ['bookings', 'booking']) {
    if (Array.isArray(root[key])) {
      const items = root[key] as CrmBooking[]
      return { items, currentPage: 1, lastPage: 1, perPage: items.length || 10, total: items.length }
    }
  }
  return { items: [], currentPage: 1, lastPage: 1, perPage: 10, total: 0 }
}

function extractBookingItem(payload: unknown): CrmBooking {
  if (Array.isArray(payload)) return (payload[0] ?? {}) as CrmBooking
  const root = (payload ?? {}) as UnknownRecord
  let data: unknown = root.data ?? root.booking ?? root
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const nested = data as UnknownRecord
    if (nested.data && typeof nested.data === 'object') {
      data = nested.data
    } else if (nested.booking && typeof nested.booking === 'object') {
      data = nested.booking
    }
  }
  if (Array.isArray(data)) data = data[0] ?? {}
  return (data ?? {}) as CrmBooking
}

/** Normalizes backend booking status strings to one of the four supported PATCH values. */
export function normalizeBookingStatus(status: unknown): CrmBookingStatus {
  const value = String(status ?? '').trim().toLowerCase()
  if (value === 'approved') return 'Approved'
  if (value === 'hold' || value === 'on hold') return 'Hold'
  if (value === 'cancel' || value === 'canceled' || value === 'cancelled') return 'Cancel'
  return 'Pending'
}

/** Preserves the raw backend status for display when it isn't one of the four PATCH values (e.g. "Active"). */
export function displayBookingStatus(status: unknown): string {
  const raw = String(status ?? '').trim()
  if (!raw) return 'Pending'
  const lower = raw.toLowerCase()
  if (lower === 'pending') return 'Pending'
  if (lower === 'hold' || lower === 'on hold') return 'Hold'
  if (lower === 'approved') return 'Approved'
  if (lower === 'cancel' || lower === 'canceled' || lower === 'cancelled') return 'Cancel'
  return raw
}

export function bookingToFormValues(booking: CrmBooking): CrmBookingFormValues {
  return {
    firm_name: String(booking.firm_name ?? ''),
    address: String(booking.address ?? ''),
    contact_name: String(booking.contact_name ?? ''),
    contact_mobile: String(booking.contact_mobile ?? ''),
    contact_email: String(booking.contact_email ?? ''),
    booking_stall: String(booking.booking_stall ?? ''),
    booking_amount:
      booking.booking_amount !== undefined && booking.booking_amount !== null
        ? String(booking.booking_amount)
        : '',
    remarks: String(booking.remarks ?? ''),
    booking_status: normalizeBookingStatus(booking.booking_status),
  }
}

export function validateCrmBookingForm(
  values: CrmBookingFormValues,
): CrmBookingFieldErrors {
  const errors: CrmBookingFieldErrors = {}

  const firmError = validateText(values.firm_name, {
    label: 'firm name',
    minLength: 2,
    maxLength: 120,
  })
  if (firmError) errors.firm_name = firmError

  const addressError = validateText(values.address, {
    label: 'address',
    minLength: 5,
    maxLength: 300,
  })
  if (addressError) errors.address = addressError

  const nameError = validateText(values.contact_name, {
    label: 'contact name',
    minLength: 2,
    maxLength: 80,
  })
  if (nameError) errors.contact_name = nameError

  const mobileError = validateMobile(values.contact_mobile)
  if (mobileError) errors.contact_mobile = mobileError

  const emailError = validateEmail(values.contact_email)
  if (emailError) errors.contact_email = emailError

  const stallError = validateText(values.booking_stall, {
    label: 'stall',
    maxLength: 120,
  })
  if (stallError) errors.booking_stall = stallError

  const amountText = values.booking_amount.trim()
  if (!amountText) {
    errors.booking_amount = 'Please enter the booking amount.'
  } else if (!AMOUNT_PATTERN.test(amountText) || Number(amountText) <= 0) {
    errors.booking_amount = 'Please enter a valid booking amount.'
  }

  if (values.remarks.trim().length > 500) {
    errors.remarks = 'Please keep remarks under 500 characters.'
  }

  if (!CRM_BOOKING_STATUSES.includes(values.booking_status)) {
    errors.booking_status = 'Please select a valid status.'
  }

  return errors
}

function buildBookingPayload(values: CrmBookingFormValues) {
  return {
    firm_name: normalizeName(values.firm_name),
    address: values.address.trim().replace(/\s+/g, ' '),
    contact_name: normalizeName(values.contact_name),
    contact_mobile: normalizeMobile(values.contact_mobile),
    contact_email: normalizeEmail(values.contact_email),
    booking_stall: values.booking_stall.trim(),
    booking_amount: Number(values.booking_amount.trim()),
    remarks: values.remarks.trim(),
    booking_status: values.booking_status,
  }
}

/** `GET booking` with server-side `search`, `status`, `year`, `page`, and `per_page` filters. */
export async function fetchCrmBookings(query: CrmBookingQuery = {}): Promise<CrmBookingPage> {
  const params = new URLSearchParams()
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.status?.trim()) params.set('status', query.status.trim())
  if (query.year?.trim()) params.set('year', query.year.trim())
  if (query.page && query.page > 0) params.set('page', String(query.page))
  if (query.per_page && query.per_page > 0) params.set('per_page', String(query.per_page))
  const qs = params.toString()
  const endpoint = qs ? `${CRM_BOOKING_ENDPOINTS.list}?${qs}` : CRM_BOOKING_ENDPOINTS.list
  const response = await crmGet<unknown>(endpoint)
  return extractBookingPage(response)
}

/** `GET booking/{id}` */
export async function fetchCrmBookingById(id: string | number): Promise<CrmBooking> {
  const response = await crmGet<unknown>(CRM_BOOKING_ENDPOINTS.detail(id))
  return extractBookingItem(response)
}

/** `PUT booking/{id}` */
export async function updateCrmBooking(
  id: string | number,
  values: CrmBookingFormValues,
): Promise<unknown> {
  return crmRequest<unknown>(CRM_BOOKING_ENDPOINTS.update(id), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildBookingPayload(values)),
  })
}

/**
 * `PATCH bookings/{id}/status`
 * Falls back to method-spoofed `POST` (`_method=PATCH`) when the Laravel
 * backend rejects direct PATCH routes with 405/500 (same behavior as content APIs).
 */
export async function updateCrmBookingStatus(
  id: string | number,
  bookingStatus: CrmBookingStatus,
): Promise<unknown> {
  const path = CRM_BOOKING_ENDPOINTS.updateStatus(id)
  try {
    return await crmRequest<unknown>(path, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_status: bookingStatus }),
    })
  } catch (error) {
    if (!(error instanceof ApiError) || (error.status !== 405 && error.status !== 500)) {
      throw error
    }
    const form = new FormData()
    form.append('_method', 'PATCH')
    form.append('booking_status', bookingStatus)
    return crmRequest<unknown>(path, {
      method: 'POST',
      body: form,
    })
  }
}

/** `DELETE booking/{id}` */
export async function deleteCrmBooking(id: string | number): Promise<unknown> {
  return crmRequest<unknown>(CRM_BOOKING_ENDPOINTS.remove(id), {
    method: 'DELETE',
  })
}
