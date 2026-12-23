import { TRADE_FAIR } from '@/constants'
import { ApiError, apiPost, type ApiMutationResponse } from '@/lib/http-client'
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

function resolveStallAmount(stallName: string, stallSize: string): number | undefined {
  const stall = TRADE_FAIR.stalls.items.find((item) => item.name === stallName.trim())
  if (!stall) return undefined
  if (stall.variants && stall.variants.length > 0) {
    const variant = stall.variants.find((item) => item.size === stallSize.trim())
    return variant?.price ?? stall.price
  }
  return stall.price
}

/** Posts a new stall booking to the `createBooking` API using the locked stall price. */
export async function createBooking(values: BookingFormValues): Promise<ApiMutationResponse> {
  const stallAmount = resolveStallAmount(values.booking_stall, values.booking_stall_size)
  if (stallAmount === undefined) {
    throw new ApiError(
      'Please select a valid stall before submitting your booking.',
      400,
      BOOKING_ENDPOINTS.createBooking,
    )
  }

  const payload: CreateBookingPayload = {
    firm_name: normalizeName(values.firm_name),
    address: values.address.trim().replace(/\s+/g, ' '),
    contact_name: normalizeName(values.contact_name),
    contact_mobile: normalizeMobile(values.contact_mobile),
    contact_email: normalizeEmail(values.contact_email),
    booking_stall: values.booking_stall.trim(),
    booking_stall_size: values.booking_stall_size.trim(),
    booking_amount: stallAmount,
    remarks: values.remarks.trim(),
  }

  const response = await apiPost<ApiMutationResponse & { code?: number | string; msg?: string }, CreateBookingPayload>(
    BOOKING_ENDPOINTS.createBooking,
    payload,
  )

  const data = response?.data
  // Guard against the backend route returning a Laravel paginator (list response)
  // with HTTP 200 instead of actually creating a booking.
  if (data && typeof data === 'object' && 'current_page' in data) {
    throw new ApiError(
      'Your booking could not be saved right now because the booking endpoint returned a list response instead of creating a booking.',
      502,
      BOOKING_ENDPOINTS.createBooking,
    )
  }

  const numericCode = Number(response?.code)
  if (
    response?.status === false ||
    response?.success === false ||
    (Number.isFinite(numericCode) && numericCode >= 400)
  ) {
    throw new ApiError(
      response?.msg || response?.message || 'Could not submit your booking right now.',
      Number.isFinite(numericCode) && numericCode >= 400 ? numericCode : 400,
      BOOKING_ENDPOINTS.createBooking,
    )
  }

  return response
}
