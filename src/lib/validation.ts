/**
 * Reusable, framework-free form validation + normalization helpers.
 * Validators return a human-readable error string, or `undefined` when valid.
 * Normalizers return the clean value that should be submitted to the API.
 *
 * Use these primitives everywhere a form needs validation instead of writing
 * one-off regex checks inside modules.
 */

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
const NAME_PATTERN = /^[\p{L}][\p{L}\s.'-]*$/u
const UTM_PATTERN = /^[A-Za-z0-9._-]*$/
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
const AADHAAR_PATTERN = /^\d{12}$/
const PINCODE_PATTERN = /^[1-9][0-9]{5}$/
const PASSPORT_PATTERN = /^[A-Z0-9]{6,12}$/
const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/
const TEN_DIGIT_PATTERN = /^\d{10}$/

// ---------------------------------------------------------------------------
// Primitive checks (boolean)
// ---------------------------------------------------------------------------

export function isEmptyValue(value: string | null | undefined): boolean {
  return !value || !value.trim()
}

export function isDigits(value: string): boolean {
  return /^\d+$/.test(value)
}

/** True for values made of the same digit repeated (e.g. 0000000000). */
export function isRepeatedDigits(value: string): boolean {
  return /^(\d)\1+$/.test(value)
}

/** Indian 10-digit mobile starting with 6–9. */
export function isIndianMobile(value: string): boolean {
  return INDIAN_MOBILE_PATTERN.test(value)
}

export function isTenDigitNumber(value: string): boolean {
  return TEN_DIGIT_PATTERN.test(value)
}

/** Loose format check, matching `validateEmail` below. */
export function isEmailAddress(value: string): boolean {
  const email = normalizeEmail(value)
  if (!email || email.length > 254 || email.includes('..')) return false
  const [localPart] = email.split('@')
  return (localPart?.length ?? 0) <= 64 && EMAIL_PATTERN.test(email)
}

export function isPanNumber(value: string): boolean {
  return PAN_PATTERN.test(value)
}

export function isAadhaarNumber(value: string): boolean {
  return AADHAAR_PATTERN.test(value)
}

export function isPincode(value: string): boolean {
  return PINCODE_PATTERN.test(value)
}

export function isPassportNumber(value: string): boolean {
  return PASSPORT_PATTERN.test(value)
}

export function isAlphaNumeric(value: string): boolean {
  return /^[A-Za-z0-9]+$/.test(value)
}

export function isValidDateValue(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime())
}

export function isFutureDate(value: string): boolean {
  return new Date(value).getTime() > Date.now()
}

// ---------------------------------------------------------------------------
// Configurable rule helpers
// ---------------------------------------------------------------------------

export interface TextRuleOptions {
  label: string
  required?: boolean
  minLength?: number
  maxLength?: number
  messages?: {
    required?: string
    min?: string
    max?: string
  }
}

/**
 * Required + length validation with custom wording.
 * Used by forms where the API expects specific messages per field.
 */
export function validateTextRule(
  value: string,
  options: TextRuleOptions,
): string | undefined {
  const text = value.trim()
  if (!text) {
    if (options.required === false) return undefined
    return options.messages?.required ?? `${options.label} is required`
  }
  if (options.minLength !== undefined && text.length < options.minLength) {
    return options.messages?.min ?? `${options.label} must be at least ${options.minLength} characters`
  }
  if (options.maxLength !== undefined && text.length > options.maxLength) {
    return options.messages?.max ?? `${options.label} must be under ${options.maxLength} characters`
  }
  return undefined
}

export interface PatternRuleOptions {
  pattern: RegExp
  message: string
  /** When false, an empty value is considered valid. Defaults to true. */
  required?: boolean
  /** Overrides the message returned for an empty value. */
  requiredMessage?: string
}

export function validatePattern(
  value: string,
  options: PatternRuleOptions,
): string | undefined {
  const text = value.trim()
  if (!text) {
    if (options.required === false) return undefined
    return options.requiredMessage ?? options.message
  }
  return options.pattern.test(text) ? undefined : options.message
}

export interface DigitsRuleOptions {
  /** Exact number of digits required. */
  length: number
  requiredMessage?: string
  lengthMessage?: string
  /** Reject repeated digits such as 0000000000. */
  rejectRepeated?: boolean
  /** Message used when `rejectRepeated` matches. */
  repeatedMessage?: string
  /** Extra constraint, e.g. Indian mobiles must start with 6–9. */
  pattern?: RegExp
  patternMessage?: string
}

/** Digit-only field of an exact length (mobile, pincode, OTP, MID, year). */
export function validateDigits(
  value: string,
  options: DigitsRuleOptions,
): string | undefined {
  const text = value.trim()
  if (!text) return options.requiredMessage
  if (!new RegExp(`^\\d{${options.length}}$`).test(text)) {
    return options.lengthMessage
  }
  if (options.rejectRepeated && isRepeatedDigits(text)) {
    return options.repeatedMessage ?? 'Invalid number (repeated digits)'
  }
  if (options.pattern && !options.pattern.test(text)) {
    return options.patternMessage
  }
  return undefined
}

export interface DateRuleOptions {
  label: string
  required?: boolean
  /** When false, dates in the future are accepted. Defaults to false. */
  allowFuture?: boolean
  requiredMessage?: string
  invalidMessage?: string
  futureMessage?: string
}

/** Date input validation: presence, valid date and not-in-the-future. */
export function validateDateRule(
  value: string,
  options: DateRuleOptions,
): string | undefined {
  const text = value.trim()
  if (!text) {
    return options.required === false
      ? undefined
      : (options.requiredMessage ?? `${options.label} is required`)
  }
  if (!isValidDateValue(text)) {
    return options.invalidMessage ?? `${options.label} is not a valid date`
  }
  if (!options.allowFuture && isFutureDate(text)) {
    return options.futureMessage ?? `${options.label} cannot be in the future`
  }
  return undefined
}

export interface YearRuleOptions {
  min: number
  max: number
  requiredMessage?: string
  rangeMessage?: string
}

export function validateYear(
  value: string,
  options: YearRuleOptions,
): string | undefined {
  const text = value.trim()
  if (!text) return options.requiredMessage
  const year = Number(text)
  if (!/^\d{4}$/.test(text) || year < options.min || year > options.max) {
    return (
      options.rangeMessage ??
      `Enter a valid year (${options.min} - ${options.max})`
    )
  }
  return undefined
}

export interface OtpRuleOptions {
  /** Number of digits expected. */
  length: number
  requiredMessage?: string
  lengthMessage?: string
}

/** OTP validation: required and exactly `length` digits. */
export function validateOtp(
  value: string,
  options: OtpRuleOptions,
): string | undefined {
  const text = value.trim()
  if (!text) {
    return options.requiredMessage ?? 'Please enter OTP'
  }
  if (!new RegExp(`^\\d{${options.length}}$`).test(text)) {
    return (
      options.lengthMessage ??
      `Please enter the complete ${options.length}-digit OTP`
    )
  }
  return undefined
}

/** Returns the first concrete error message in an error map. */
export function firstError(
  errors: Partial<Record<string, string | undefined>>,
): string | undefined {
  return Object.values(errors).find((message): message is string => Boolean(message))
}

export function hasErrors(
  errors: Partial<Record<string, string | undefined>>,
): boolean {
  return Boolean(firstError(errors))
}

// ---------------------------------------------------------------------------
// Existing contact-form validators (kept for backwards compatibility)
// ---------------------------------------------------------------------------

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function validateEmail(value: string): string | undefined {
  const email = normalizeEmail(value)
  if (!email) return 'Please enter your email address.'
  if (!isEmailAddress(email)) {
    return 'Please enter a valid email address (e.g. you@example.com).'
  }
  return undefined
}

export function normalizeMobile(value: string): string {
  return value.trim().replace(/[\s\-().]/g, '')
}

export function isValidMobile(value: string): boolean {
  const mobile = normalizeMobile(value)
  if (/^\+[1-9]\d{9,14}$/.test(mobile)) return true // +country code, 10–15 digits
  if (/^[6-9]\d{9}$/.test(mobile)) return true // Indian 10-digit mobile
  if (/^91[6-9]\d{9}$/.test(mobile)) return true // 91 + Indian mobile (no '+')
  if (/^0[6-9]\d{9}$/.test(mobile)) return true // trunk '0' + Indian mobile
  return false
}

export function validateMobile(value: string): string | undefined {
  if (!value.trim()) return 'Please enter your mobile number.'
  return isValidMobile(value)
    ? undefined
    : 'Please enter a valid mobile number (e.g. +91 98765 43210).'
}

export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

export function validateFullName(value: string): string | undefined {
  const name = normalizeName(value)
  if (!name) return 'Please enter your full name.'
  if (name.length < 3) return 'Please enter your full name (at least 3 characters).'
  if (name.length > 60) return 'Please keep your name under 60 characters.'
  if (!NAME_PATTERN.test(name)) return 'Please enter your name using letters only.'
  return undefined
}

export function validateRequired(value: string, label: string): string | undefined {
  return value.trim() ? undefined : `Please enter your ${label}.`
}

export function validateText(
  value: string,
  options: { label: string; minLength?: number; maxLength?: number },
): string | undefined {
  const text = value.trim()
  if (!text) return `Please enter your ${options.label}.`
  if (options.minLength && text.length < options.minLength) {
    return `Please enter at least ${options.minLength} characters.`
  }
  if (options.maxLength && text.length > options.maxLength) {
    return `Please keep it under ${options.maxLength} characters.`
  }
  return undefined
}

/** Returns the UTM value when it is safe to send, otherwise ''. */
export function sanitizeUtmParam(value: string | null | undefined): string {
  const utm = (value ?? '').trim()
  return utm && utm.length <= 100 && UTM_PATTERN.test(utm) ? utm : ''
}

export function validateUtmParam(
  value: string | undefined,
  label: string,
): string | undefined {
  if (!value?.trim()) return undefined
  const utm = value.trim()
  return utm.length <= 100 && UTM_PATTERN.test(utm) ? undefined : `Invalid ${label} value.`
}
