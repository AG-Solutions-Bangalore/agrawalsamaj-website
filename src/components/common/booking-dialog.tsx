import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  X,
} from 'lucide-react'
import { TRADE_FAIR } from '@/constants'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/http-client'
import { cn, formatINR } from '@/lib/utils'
import {
  createBooking,
  validateBookingValues,
  type BookingFieldErrors,
  type BookingFormValues,
} from '@/lib/booking'

export interface BookingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Stall name preselected from the clicked stall card. */
  initialStall?: string
  /** Stall size preselected from the clicked stall card (variant size for Premium). */
  initialStallSize?: string
  /** Booking amount preselected from the clicked stall card. */
  initialAmount?: string
}

const EMPTY_VALUES: BookingFormValues = {
  firm_name: '',
  address: '',
  contact_name: '',
  contact_mobile: '',
  contact_email: '',
  booking_stall: '',
  booking_stall_size: '',
  booking_amount: '',
  remarks: '',
}

interface StallChoice {
  key: string
  name: string
  shortLabel: string
  size: string
  price: number
}

/** Every bookable stall option, flattening the Premium size variants. */
const STALL_CHOICES: StallChoice[] = TRADE_FAIR.stalls.items.flatMap((stall) => {
  const options =
    stall.variants && stall.variants.length > 0
      ? stall.variants
      : [{ size: stall.size, price: stall.price }]
  return options.map((option) => ({
    key: `${stall.id}:${option.size}`,
    name: stall.name,
    shortLabel: stall.name.replace(/\s+Stall$/i, ''),
    size: option.size,
    price: option.price,
  }))
})

function findChoice(stallName?: string, stallSize?: string): StallChoice | undefined {
  if (!stallName) return undefined
  return (
    STALL_CHOICES.find((choice) => choice.name === stallName && choice.size === stallSize) ??
    STALL_CHOICES.find((choice) => choice.name === stallName)
  )
}

function initialValuesFor(
  stallName?: string,
  stallSize?: string,
  amount?: string,
): BookingFormValues {
  const choice = findChoice(stallName, stallSize)
  return {
    ...EMPTY_VALUES,
    booking_stall: choice?.name ?? stallName ?? '',
    booking_stall_size: choice?.size ?? stallSize ?? '',
    booking_amount: amount ?? (choice ? String(choice.price) : ''),
  }
}

const controlBase =
  'w-full rounded-xl border border-stone-200 bg-white text-[14px] font-medium text-ink shadow-[0_1px_2px_rgba(28,25,23,0.03)] outline-none transition placeholder:font-normal placeholder:text-stone-400 hover:border-stone-300 focus:border-brand-700 focus:ring-4 focus:ring-brand-700/10 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:opacity-60 sm:text-[13.5px]'

const controlError =
  'border-red-400 bg-red-50/30 hover:border-red-400 focus:border-red-500 focus:ring-red-500/15'

function FormField({
  label,
  htmlFor,
  required,
  optional,
  error,
  className,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  optional?: boolean
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="text-[12.5px] font-semibold text-stone-700">
          {label}
          {required ? <span className="ml-0.5 text-brand-700">*</span> : null}
        </label>
        {optional ? <span className="text-[11px] font-medium text-stone-400">Optional</span> : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Fast single-step stall booking dialog for Agrawal Trade Fair 2.0.
 * Header and footer are always pinned; only the middle form area scrolls
 * so the Book stall button is never hidden on mobile or small screens.
 */
export function BookingDialog({
  open,
  onOpenChange,
  initialStall,
  initialStallSize,
  initialAmount,
}: BookingDialogProps) {
  const idPrefix = useId()
  const formId = `${idPrefix}-form`
  const [values, setValues] = useState<BookingFormValues>(() =>
    initialValuesFor(initialStall, initialStallSize, initialAmount),
  )
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Reset the form each time the dialog opens, keeping the clicked stall selection.
  useEffect(() => {
    if (!open) return
    setValues(initialValuesFor(initialStall, initialStallSize, initialAmount))
    setFieldErrors({})
    setErrorMessage(null)
    setSubmitting(false)
    setSubmitted(false)
  }, [open, initialStall, initialStallSize, initialAmount])

  useEffect(() => {
    if (!open) return
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !submitting) onOpenChange(false)
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, submitting, onOpenChange])

  if (!open) return null

  const selectedChoice = STALL_CHOICES.find(
    (choice) =>
      choice.name === values.booking_stall && choice.size === values.booking_stall_size,
  )

  function updateField<K extends keyof BookingFormValues>(field: K, value: BookingFormValues[K]) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous))
  }

  function handleSelectStall(choice: StallChoice) {
    setValues((previous) => ({
      ...previous,
      booking_stall: choice.name,
      booking_stall_size: choice.size,
      booking_amount: String(choice.price),
    }))
    setFieldErrors((previous) => ({
      ...previous,
      booking_stall: undefined,
      booking_stall_size: undefined,
      booking_amount: undefined,
    }))
    setErrorMessage(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const errors = validateBookingValues(values)
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) {
      setErrorMessage(null)
      return
    }

    setSubmitting(true)
    setErrorMessage(null)
    try {
      await createBooking(values)
      setSubmitted(true)
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Could not submit your booking right now. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function closeDialog() {
    if (submitting) return
    onOpenChange(false)
  }

  const fieldId = (name: string) => `${idPrefix}-${name}`

  return (
    <div
      className="ask-fade fixed inset-0 z-[70] flex items-end justify-center bg-brand-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={closeDialog}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={submitted ? 'Booking request received' : 'Book your stall'}
        data-lenis-prevent
        className="flex max-h-[92dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Pinned Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-stone-100 bg-white px-5 pb-3.5 pt-4 sm:px-6 sm:pt-5">
          <div className="min-w-0">
            <h2 className="font-display text-[22px] font-bold leading-tight text-brand-900 sm:text-2xl">
              {submitted ? 'Booking request received' : 'Book your stall'}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-stone-500">
              {submitted
                ? 'Our team will contact you shortly to confirm your slot.'
                : `${TRADE_FAIR.name} • ${TRADE_FAIR.dates.short}`}
            </p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            disabled={submitting}
            aria-label="Close dialog"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-500 transition hover:bg-stone-200 hover:text-stone-800 disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Only */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
          {submitted ? (
            <div className="space-y-4">
              <div className="flex flex-col items-center rounded-2xl border border-emerald-200/80 bg-emerald-50/60 px-5 py-6 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700 ring-8 ring-emerald-50">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-emerald-950">
                  Thank you! Your stall request is saved.
                </p>
                <p className="mt-1 text-xs text-emerald-800/80">
                  We will reach out on {values.contact_mobile} with next steps.
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-brand-900/10 bg-cream-50/80 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                    Firm
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">{values.firm_name}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                    Stall
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {values.booking_stall}
                    {values.booking_stall_size ? ` • ${values.booking_stall_size}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                    Contact
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {values.contact_name}
                    <span className="block text-xs text-stone-500">{values.contact_mobile}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                    Booking amount
                  </dt>
                  <dd className="mt-0.5 font-display text-lg font-bold tabular-nums text-brand-900">
                    {formatINR(Number(selectedChoice?.price ?? values.booking_amount))}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* One-tap Stall Pills */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-stone-700">
                    Choose a stall <span className="text-brand-700">*</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400">
                    <Lock className="size-3 text-gold-600" aria-hidden="true" />
                    Fixed price
                  </span>
                </div>

                <div
                  className="flex flex-wrap gap-2"
                  role="radiogroup"
                  aria-label="Choose a stall"
                >
                  {STALL_CHOICES.map((choice) => {
                    const active = selectedChoice?.key === choice.key
                    return (
                      <button
                        key={choice.key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectStall(choice)}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-left text-[12.5px] transition-all',
                          active
                            ? 'border-brand-800 bg-brand-800 text-cream-50 shadow-[0_4px_12px_-4px_rgba(122,22,40,0.5)]'
                            : 'border-stone-200 bg-cream-50/70 text-stone-700 hover:border-brand-400 hover:bg-brand-50/50',
                        )}
                      >
                        {active ? (
                          <Check className="size-3.5 shrink-0 text-gold-300" strokeWidth={3} aria-hidden="true" />
                        ) : null}
                        <span className="font-semibold">{choice.shortLabel}</span>
                        <span className={cn('text-[11.5px]', active ? 'text-cream-100/80' : 'text-stone-500')}>
                          {choice.size}
                        </span>
                        <span className={cn('font-bold tabular-nums', active ? 'text-gold-300' : 'text-brand-900')}>
                          {formatINR(choice.price)}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {fieldErrors.booking_stall ? (
                  <p role="alert" className="mt-1.5 text-[11px] font-medium text-red-600">
                    {fieldErrors.booking_stall}
                  </p>
                ) : null}
              </div>

              {/* Fast 2-Column Fields */}
              <div className="grid grid-cols-1 gap-x-3.5 gap-y-3 sm:grid-cols-2">
                <FormField
                  label="Firm name"
                  htmlFor={fieldId('firm_name')}
                  required
                  error={fieldErrors.firm_name}
                >
                  <div className="relative">
                    <Building2
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id={fieldId('firm_name')}
                      name="firm_name"
                      type="text"
                      autoComplete="organization"
                      required
                      value={values.firm_name}
                      onChange={(event) => updateField('firm_name', event.target.value)}
                      placeholder="Business / company name"
                      className={cn(controlBase, 'h-10 pl-9 pr-3', fieldErrors.firm_name && controlError)}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Contact name"
                  htmlFor={fieldId('contact_name')}
                  required
                  error={fieldErrors.contact_name}
                >
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id={fieldId('contact_name')}
                      name="contact_name"
                      type="text"
                      autoComplete="name"
                      required
                      value={values.contact_name}
                      onChange={(event) => updateField('contact_name', event.target.value)}
                      placeholder="Your full name"
                      className={cn(controlBase, 'h-10 pl-9 pr-3', fieldErrors.contact_name && controlError)}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Mobile number"
                  htmlFor={fieldId('contact_mobile')}
                  required
                  error={fieldErrors.contact_mobile}
                >
                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id={fieldId('contact_mobile')}
                      name="contact_mobile"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={values.contact_mobile}
                      onChange={(event) => updateField('contact_mobile', event.target.value)}
                      placeholder="+91 98765 43210"
                      className={cn(controlBase, 'h-10 pl-9 pr-3', fieldErrors.contact_mobile && controlError)}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Email address"
                  htmlFor={fieldId('contact_email')}
                  required
                  error={fieldErrors.contact_email}
                >
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id={fieldId('contact_email')}
                      name="contact_email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={values.contact_email}
                      onChange={(event) => updateField('contact_email', event.target.value)}
                      placeholder="you@company.com"
                      className={cn(controlBase, 'h-10 pl-9 pr-3', fieldErrors.contact_email && controlError)}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Business address"
                  htmlFor={fieldId('address')}
                  required
                  error={fieldErrors.address}
                >
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute left-3 top-3 size-4 text-stone-400"
                      aria-hidden="true"
                    />
                    <textarea
                      id={fieldId('address')}
                      name="address"
                      rows={2}
                      required
                      value={values.address}
                      onChange={(event) => updateField('address', event.target.value)}
                      placeholder="Street, area, city & PIN"
                      className={cn(
                        controlBase,
                        'min-h-[60px] resize-none py-2 pl-9 pr-3 leading-snug',
                        fieldErrors.address && controlError,
                      )}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Remarks"
                  htmlFor={fieldId('remarks')}
                  optional
                  error={fieldErrors.remarks}
                >
                  <textarea
                    id={fieldId('remarks')}
                    name="remarks"
                    rows={2}
                    value={values.remarks}
                    onChange={(event) => updateField('remarks', event.target.value)}
                    placeholder="Power socket, corner stall, etc."
                    className={cn(
                      controlBase,
                      'min-h-[60px] resize-none px-3.5 py-2 leading-snug',
                      fieldErrors.remarks && controlError,
                    )}
                  />
                </FormField>
              </div>

              {errorMessage ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}
            </form>
          )}
        </div>

        {/* Always-Pinned Sticky Footer */}
        <footer className="shrink-0 border-t border-stone-200/80 bg-white px-5 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-18px_rgba(28,25,23,0.18)] sm:px-6 sm:pb-4">
          {submitted ? (
            <Button type="button" size="md" onClick={closeDialog} className="w-full">
              Done
            </Button>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-stone-400">
                  Total (excl. GST)
                </p>
                <p
                  className={cn(
                    'truncate tabular-nums',
                    selectedChoice
                      ? 'font-display text-lg font-bold leading-tight text-brand-900'
                      : 'text-xs font-medium text-stone-500',
                  )}
                >
                  {selectedChoice ? formatINR(selectedChoice.price) : 'Select a stall'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={closeDialog}
                  disabled={submitting}
                  className="hidden h-10 border-stone-300 bg-white px-4 text-stone-700 hover:bg-stone-50 sm:inline-flex"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form={formId}
                  variant="primary"
                  size="md"
                  disabled={submitting}
                  className="h-10.5 px-5 shadow-[0_8px_18px_-8px_rgba(122,22,40,0.65)] sm:min-w-36"
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CalendarCheck className="size-4" aria-hidden="true" />
                  )}
                  {submitting ? 'Submitting…' : 'Book stall'}
                </Button>
              </div>
            </div>
          )}
        </footer>
      </div>
    </div>
  )
}
