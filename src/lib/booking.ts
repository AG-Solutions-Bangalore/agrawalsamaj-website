import { apiPost, type ApiMutationResponse } from '@/lib/http-client'
import {
  normalizeEmail,
  normalizeMobile,
  normalizeName,
  validateEmail,
  validateMobile,
  validateText,
} from '@/lib/validation'

/** Form values captured by the stall booking dialog. */
export interface BookingFormValues {
  firm_name: string
  address: string
  contact_name: string
  contact_mobile: string
  contact_email: string
  booking_stall: string
  booking_stall_size: string
  booking_amount: string
  remarks: string
}

export type BookingFieldErrors = Partial<Record<keyof BookingFormValues, string>>

/** Payload accepted by the `createBooking` API. */
export interface CreateBookingPayload {
  firm_name: string
  address: string
  contact_name: string
  contact_mobile: string
  contact_email: string
  booking_stall: string
  booking_stall_size: string
  booking_amount: number
  remarks: string
}

export const BOOKING_ENDPOINTS = {
  createBooking: 'createBooking',
} as const

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

/** Validates the booking dialog fields using the shared validators. */
export function validateBookingValues(values: BookingFormValues): BookingFieldErrors {
  const errors: BookingFieldErrors = {}

  const firmNameError = validateText(values.firm_name, {
    label: 'firm name',
    minLength: 2,
    maxLength: 120,
  })
  if (firmNameError) errors.firm_name = firmNameError

  const addressError = validateText(values.address, {
    label: 'address',
    minLength: 5,
    maxLength: 300,
  })
  if (addressError) errors.address = addressError

  const contactNameError = validateText(values.contact_name, {
    label: 'contact name',
    minLength: 3,
    maxLength: 60,
  })
  if (contactNameError) errors.contact_name = contactNameError

  const mobileError = validateMobile(values.contact_mobile)
  if (mobileError) errors.contact_mobile = mobileError

  const emailError = validateEmail(values.contact_email)
  if (emailError) errors.contact_email = emailError

  const stallError = validateText(values.booking_stall, { label: 'stall' })
  if (stallError) errors.booking_stall = stallError

  const stallSizeError = validateText(values.booking_stall_size, { label: 'stall size' })
  if (stallSizeError) errors.booking_stall_size = stallSizeError

  const amountText = values.booking_amount.trim()
  if (!amountText) {
    errors.booking_amount = 'Please enter the booking amount.'
  } else if (!AMOUNT_PATTERN.test(amountText) || Number(amountText) <= 0) {
    errors.booking_amount = 'Please enter a valid booking amount.'
  }

  if (values.remarks.trim().length > 500) {
    errors.remarks = 'Please keep remarks under 500 characters.'
  }

  return errors
}

/** Posts a new stall booking to the `createBooking` API. */
export function createBooking(values: BookingFormValues) {
  const payload: CreateBookingPayload = {
    firm_name: normalizeName(values.firm_name),
    address: values.address.trim().replace(/\s+/g, ' '),
    contact_name: normalizeName(values.contact_name),
    contact_mobile: normalizeMobile(values.contact_mobile),
    contact_email: normalizeEmail(values.contact_email),
    booking_stall: values.booking_stall.trim(),
    booking_stall_size: values.booking_stall_size.trim(),
    booking_amount: Number(values.booking_amount.trim()),
    remarks: values.remarks.trim(),
  }

  return apiPost<ApiMutationResponse, CreateBookingPayload>(
    BOOKING_ENDPOINTS.createBooking,
    payload,
  )
}
