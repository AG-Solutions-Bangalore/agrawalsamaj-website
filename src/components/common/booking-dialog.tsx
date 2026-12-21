import { useEffect, useState, type FormEvent } from 'react'
import { CalendarCheck, Loader2 } from 'lucide-react'
import { TRADE_FAIR } from '@/constants'
import { Modal } from '@/components/ui/modal'
import { Field, Input, Select, Textarea } from '@/components/ui/form'
import { GlassButton } from '@/components/ui/liquid-glass/glass-button'
import { ApiError } from '@/lib/http-client'
import { formatINR } from '@/lib/utils'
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

/**
 * Compact stall booking dialog for Agrawal Trade Fair 2.0, built on the shared
 * `Modal` with the liquid-glass form controls. Submits to `createBooking`.
 */
export function BookingDialog({
  open,
  onOpenChange,
  initialStall,
  initialStallSize,
  initialAmount,
}: BookingDialogProps) {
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

  function updateField<K extends keyof BookingFormValues>(field: K, value: BookingFormValues[K]) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous))
  }

  function handleStallChange(stallKey: string) {
    const choice = STALL_CHOICES.find((item) => item.key === stallKey)
    setValues((previous) => ({
      ...previous,
      booking_stall: choice?.name ?? '',
      booking_stall_size: choice?.size ?? '',
      booking_amount: choice ? String(choice.price) : '',
    }))
    setFieldErrors((previous) => ({
      ...previous,
      booking_stall: undefined,
      booking_stall_size: undefined,
      booking_amount: undefined,
    }))
  }

  const selectedKey =
    STALL_CHOICES.find(
      (choice) =>
        choice.name === values.booking_stall && choice.size === values.booking_stall_size,
    )?.key ?? ''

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

  return (
    <Modal
      open={open}
      onClose={closeDialog}
      title={submitted ? 'Booking request received' : 'Book your stall'}
      description={
        submitted
          ? 'Our team will contact you shortly with the next steps.'
          : `${TRADE_FAIR.name} • ${TRADE_FAIR.dates.display}`
      }
      size="md"
      compact
    >
      {submitted ? (
        <div className="space-y-3">
          <dl className="grid grid-cols-2 gap-2.5 rounded-xl bg-cream-50 p-3 text-[13px] ring-1 ring-brand-900/10">
            <div>
              <dt className="text-[11px] text-muted">Firm</dt>
              <dd className="mt-0.5 font-medium text-ink">{values.firm_name}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">Stall</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {values.booking_stall}
                {values.booking_stall_size ? ` • ${values.booking_stall_size}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">Contact</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {values.contact_name} • {values.contact_mobile}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">Booking amount</dt>
              <dd className="mt-0.5 font-medium text-ink">
                ₹{Number(values.booking_amount).toLocaleString('en-IN')}
              </dd>
            </div>
          </dl>
          <div className="flex justify-end">
            <GlassButton
              type="button"
              material="tinted"
              size="sm"
              onClick={closeDialog}
              className="w-full border border-transparent bg-brand-800 text-cream-50 hover:bg-brand-900 sm:w-auto"
            >
              Done
            </GlassButton>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-2 sm:space-y-2.5">
          <div className="grid grid-cols-1 gap-x-2.5 gap-y-2 sm:grid-cols-2">
            <Field label="Firm Name" required compact error={fieldErrors.firm_name}>
              <Input
                name="firm_name"
                autoComplete="organization"
                required
                compact
                value={values.firm_name}
                onChange={(event) => updateField('firm_name', event.target.value)}
                placeholder="Firm / business name"
                inputClassName="sm:text-xs"
              />
            </Field>
            <Field label="Contact Name" required compact error={fieldErrors.contact_name}>
              <Input
                name="contact_name"
                autoComplete="name"
                required
                compact
                value={values.contact_name}
                onChange={(event) => updateField('contact_name', event.target.value)}
                placeholder="Your full name"
                inputClassName="sm:text-xs"
              />
            </Field>
            <Field label="Contact Mobile" required compact error={fieldErrors.contact_mobile}>
              <Input
                name="contact_mobile"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                compact
                value={values.contact_mobile}
                onChange={(event) => updateField('contact_mobile', event.target.value)}
                placeholder="+91 98XXXXXXXX"
                inputClassName="sm:text-xs"
              />
            </Field>
            <Field label="Contact Email" required compact error={fieldErrors.contact_email}>
              <Input
                name="contact_email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                compact
                value={values.contact_email}
                onChange={(event) => updateField('contact_email', event.target.value)}
                placeholder="you@example.com"
                inputClassName="sm:text-xs"
              />
            </Field>
            <Field
              label="Booking Stall"
              required
              compact
              error={fieldErrors.booking_stall}
              className="sm:col-span-2"
            >
              <Select
                name="booking_stall"
                required
                compact
                value={selectedKey}
                onChange={(event) => handleStallChange(event.target.value)}
              >
                <option value="">Select a stall</option>
                {STALL_CHOICES.map((choice) => (
                  <option key={choice.key} value={choice.key}>
                    {choice.name} — {choice.size}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Stall Size" required compact error={fieldErrors.booking_stall_size}>
              <div className="flex min-h-9 items-center rounded-lg border border-brand-900/15 bg-cream-50 px-3 text-xs font-medium text-ink-soft">
                {values.booking_stall_size || 'Select a stall to see the size'}
              </div>
            </Field>
            <Field label="Booking Amount (₹)" required compact error={fieldErrors.booking_amount}>
              <div className="flex min-h-9 items-center rounded-lg border border-brand-900/15 bg-cream-50 px-3 text-xs font-semibold text-ink tabular-nums">
                {values.booking_amount
                  ? formatINR(Number(values.booking_amount))
                  : 'Select a stall to see the amount'}
              </div>
            </Field>
          </div>

          <Field label="Address" required compact error={fieldErrors.address}>
            <Textarea
              name="address"
              required
              rows={2}
              compact
              value={values.address}
              onChange={(event) => updateField('address', event.target.value)}
              placeholder="Business address"
            />
          </Field>

          <Field label="Remarks" compact error={fieldErrors.remarks}>
            <Textarea
              name="remarks"
              rows={2}
              compact
              value={values.remarks}
              onChange={(event) => updateField('remarks', event.target.value)}
              placeholder="Additional requirements (optional)"
            />
          </Field>

          {errorMessage ? (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700"
            >
              {errorMessage}
            </p>
          ) : null}

          <div className="grid grid-cols-2 gap-2 pt-1 sm:flex sm:justify-end">
            <GlassButton
              type="button"
              size="sm"
              onClick={closeDialog}
              disabled={submitting}
              className="w-full px-3 sm:w-auto sm:px-4"
            >
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              material="tinted"
              size="sm"
              disabled={submitting}
              icon={
                submitting ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <CalendarCheck aria-hidden="true" />
                )
              }
              iconPosition="start"
              className="w-full border border-transparent bg-brand-800 px-3 text-cream-50 hover:bg-brand-900 sm:w-auto sm:px-4"
            >
              {submitting ? 'Submitting…' : 'Book stall'}
            </GlassButton>
          </div>
        </form>
      )}
    </Modal>
  )
}
