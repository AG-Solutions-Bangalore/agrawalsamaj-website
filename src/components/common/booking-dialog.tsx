import { useEffect, useState, type FormEvent } from 'react'
import { CalendarCheck, Loader2 } from 'lucide-react'
import { TRADE_FAIR } from '@/constants'
import { Modal } from '@/components/ui/modal'
import { Field, Input, Select, Textarea } from '@/components/ui/form'
import { GlassButton } from '@/components/ui/liquid-glass/glass-button'
import { ApiError } from '@/lib/http-client'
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
  booking_amount: '',
  remarks: '',
}

const STALLS = TRADE_FAIR.stalls.items

function initialValuesFor(stallName?: string, amount?: string): BookingFormValues {
  const stall = stallName ? STALLS.find((item) => item.name === stallName) : undefined
  return {
    ...EMPTY_VALUES,
    booking_stall: stallName ?? '',
    booking_amount: amount ?? (stall ? String(stall.price) : ''),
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
  initialAmount,
}: BookingDialogProps) {
  const [values, setValues] = useState<BookingFormValues>(() =>
    initialValuesFor(initialStall, initialAmount),
  )
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Reset the form each time the dialog opens, keeping the clicked stall selection.
  useEffect(() => {
    if (!open) return
    setValues(initialValuesFor(initialStall, initialAmount))
    setFieldErrors({})
    setErrorMessage(null)
    setSubmitting(false)
    setSubmitted(false)
  }, [open, initialStall, initialAmount])

  function updateField<K extends keyof BookingFormValues>(field: K, value: BookingFormValues[K]) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous))
  }

  function handleStallChange(stallName: string) {
    const stall = STALLS.find((item) => item.name === stallName)
    setValues((previous) => ({
      ...previous,
      booking_stall: stallName,
      booking_amount: stall ? String(stall.price) : previous.booking_amount,
    }))
    setFieldErrors((previous) => ({
      ...previous,
      booking_stall: undefined,
      booking_amount: undefined,
    }))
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
              <dd className="mt-0.5 font-medium text-ink">{values.booking_stall}</dd>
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
            <Field label="Booking Stall" required compact error={fieldErrors.booking_stall}>
              <Select
                name="booking_stall"
                required
                compact
                value={values.booking_stall}
                onChange={(event) => handleStallChange(event.target.value)}
              >
                <option value="">Select a stall</option>
                {STALLS.map((stall) => (
                  <option key={stall.id} value={stall.name}>
                    {stall.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Booking Amount (₹)" required compact error={fieldErrors.booking_amount}>
              <Input
                name="booking_amount"
                type="text"
                inputMode="decimal"
                required
                compact
                value={values.booking_amount}
                onChange={(event) => updateField('booking_amount', event.target.value)}
                placeholder="e.g. 150000"
                inputClassName="sm:text-xs"
              />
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
