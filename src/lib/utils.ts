export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ')
}

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/**
 * Parses the date shapes the APIs and forms send us: ISO dates (`2024-10-25`),
 * API datetimes (`2024-10-25 08:52:25`, `2024-10-25T08:52:26.000000Z`),
 * `Date` objects, timestamps and already-formatted `DD-MM-YYYY` text.
 */
export function parseDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === '') return null
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }
  if (typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  if (typeof value !== 'string') return null

  const text = value.trim()
  if (!text) return null

  const dmy = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/)
  if (dmy) {
    const date = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]))
    return Number.isNaN(date.getTime()) ? null : date
  }

  const iso = /^\d{4}-\d{2}-\d{2}$/.test(text)
    ? `${text}T00:00:00`
    : text.replace(' ', 'T')
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * The app-wide date format: `DD-MM-YYYY` (e.g. `25-10-2024`).
 * Pass `options` only when a caller genuinely needs another shape (e.g. `dateParts`).
 */
export function formatDate(
  value: unknown,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = parseDate(value)
  if (!date) return value === null || value === undefined ? '' : String(value)
  if (options) return date.toLocaleDateString('en-IN', options)
  return `${pad2(date.getDate())}-${pad2(date.getMonth() + 1)}-${date.getFullYear()}`
}

/** `DD-MM-YYYY, HH:mm` in local time; falls back to `formatDate` when no time is present. */
export function formatDateTime(value: unknown): string {
  const date = parseDate(value)
  if (!date) return value === null || value === undefined ? '' : String(value)
  const day = `${pad2(date.getDate())}-${pad2(date.getMonth() + 1)}-${date.getFullYear()}`
  const hours = pad2(date.getHours())
  const minutes = pad2(date.getMinutes())
  return `${day}, ${hours}:${minutes}`
}

/**
 * Human-friendly 12-hour time from API time/datetime strings.
 * `12:47:00` → `12:47 PM`, `03:00:00` → `3:00 AM`. Falls back to the raw text.
 */
export function formatTime(value: unknown): string {
  if (value === null || value === undefined) return ''
  const text = String(value).trim()
  if (!text) return ''
  const match = text.match(/(?:^|[T ])(\d{1,2}):(\d{2})(?::\d{2})?/)
  if (!match) return text
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour > 23 || minute > 59) return text
  const period = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${pad2(minute)} ${period}`
}

/** `YYYY-MM-DD` for `<input type="date">` values, from any parseable date. */
export function toDateInputValue(value: unknown): string {
  const date = parseDate(value)
  if (!date) return ''
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value)
}

export function dateParts(value: string): { day: string; month: string } {
  const date = parseDate(value)
  if (!date) return { day: '--', month: '---' }
  return {
    day: pad2(date.getDate()),
    month: date.toLocaleDateString('en-IN', { month: 'short' }),
  }
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}
