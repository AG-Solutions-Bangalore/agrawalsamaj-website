/**
 * Reusable, framework-free form validation + normalization helpers.
 * Validators return a human-readable error string, or `undefined` when valid.
 * Normalizers return the clean value that should be submitted to the API.
 */

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
const NAME_PATTERN = /^[\p{L}][\p{L}\s.'-]*$/u
const UTM_PATTERN = /^[A-Za-z0-9._-]*$/

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function validateEmail(value: string): string | undefined {
  const email = normalizeEmail(value)
  if (!email) return 'Please enter your email address.'
  const [localPart] = email.split('@')
  if (
    email.length > 254 ||
    (localPart?.length ?? 0) > 64 ||
    email.includes('..') ||
    !EMAIL_PATTERN.test(email)
  ) {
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
