import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useReactToPrint } from 'react-to-print'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Loader2,
  Pencil,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { PageError } from '@/components/common'
import {
  Badge,
  Button,
  ConfirmDialog,
  Field,
  Input,
  Modal,
  Select,
  Textarea,
  type BadgeTone,
} from '@/components/ui'
import { toast } from '@/components/ui/app-toaster'
import { ORGANIZATION, ROUTES, TRADE_FAIR } from '@/constants'
import { ApiError } from '@/lib/http-client'
import { useLoader } from '@/lib/use-loader'
import { formatDate, formatINR, todayISO } from '@/lib/utils'
import {
  bookingToFormValues,
  deleteCrmBooking,
  displayBookingStatus,
  fetchCrmBookingById,
  fetchCrmBookings,
  updateCrmBooking,
  updateCrmBookingStatus,
  validateCrmBookingForm,
  type CrmBookingPage,
} from '../api/booking.api'
import { getCrmSession, isCrmAdmin } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmTableSkeleton } from '../components/skeletons'
import {
  CRM_BOOKING_STATUSES,
  type CrmBooking,
  type CrmBookingFieldErrors,
  type CrmBookingFormValues,
  type CrmBookingStatus,
} from '../types'

const STALL_OPTIONS = TRADE_FAIR.stalls.items.map((stall) => stall.name)
const FILTER_STATUS_OPTIONS = ['Active', ...CRM_BOOKING_STATUSES] as const

const STATUS_TONE: Record<CrmBookingStatus, BadgeTone> = {
  Pending: 'neutral',
  Hold: 'gold',
  Approved: 'green',
  Cancel: 'red',
}

function statusTone(status: string): BadgeTone {
  return STATUS_TONE[status as CrmBookingStatus] ?? 'brand'
}

function statusOptionsFor(currentStatus: string): string[] {
  return CRM_BOOKING_STATUSES.includes(currentStatus as CrmBookingStatus)
    ? [...CRM_BOOKING_STATUSES]
    : [currentStatus, ...CRM_BOOKING_STATUSES]
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback
}

function formatAmount(value: unknown): string {
  const num = Number(value)
  if (!Number.isFinite(num)) return value ? String(value) : '—'
  return formatINR(num)
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-stone-900">{value || '—'}</dd>
    </div>
  )
}

function BookingViewModal({
  open,
  booking,
  loading,
  error,
  statusBusy,
  onClose,
  onEdit,
  onStatusChange,
}: {
  open: boolean
  booking: CrmBooking | null
  loading: boolean
  error: string | null
  statusBusy: boolean
  onClose: () => void
  onEdit: (booking: CrmBooking) => void
  onStatusChange: (booking: CrmBooking, status: CrmBookingStatus) => void
}) {
  const printRef = useRef<HTMLDivElement | null>(null)
  const [pdfBusy, setPdfBusy] = useState(false)
  const status = displayBookingStatus(booking?.booking_status)

  const safeName = String(booking?.firm_name ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const fileBase = [safeName, 'booking', booking?.id !== undefined ? String(booking.id) : '']
    .filter(Boolean)
    .join('-')

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: fileBase || 'booking-details',
    pageStyle: `
      @page { size: A4; margin: 14mm; }
      @media print {
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff; }
      }
    `,
  })

  async function handleDownloadPdf() {
    const input = printRef.current
    if (!input || !booking) return
    setPdfBusy(true)
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf'),
      ])
      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const margin = 14
      const pageWidth = pdf.internal.pageSize.getWidth() - margin * 2
      const imgHeight = (canvas.height * pageWidth) / canvas.width
      pdf.setFontSize(14)
      pdf.text(ORGANIZATION.name, margin, 16)
      pdf.setFontSize(10)
      pdf.setTextColor(100)
      pdf.text(`${TRADE_FAIR.name} — Stall Booking Details`, margin, 22)
      pdf.addImage(imgData, 'PNG', margin, 28, pageWidth, imgHeight)
      pdf.save(`${fileBase || 'booking-details'}.pdf`)
    } catch {
      toast.error('Could not generate PDF. Please try again.')
    } finally {
      setPdfBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={booking?.firm_name ? `Booking — ${booking.firm_name}` : 'Booking Details'}
      description={
        booking?.id !== undefined ? `Booking ID #${String(booking.id)}` : undefined
      }
      size="md"
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm font-medium text-stone-500">
          <Loader2 className="size-4 animate-spin" /> Loading booking details...
        </div>
      ) : error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
        >
          {error}
        </p>
      ) : booking ? (
        <div className="space-y-4">
          <div ref={printRef} className="space-y-4 bg-white p-1 print:space-y-4 print:p-0">
            {/* Print-only official letterhead */}
            <div className="hidden border-b-2 border-brand-900 pb-3.5 print:flex print:flex-wrap print:items-center print:justify-between print:gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <img
                  src={ORGANIZATION.logoPath}
                  alt={ORGANIZATION.shortName}
                  className="h-11 w-auto shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <h2 className="whitespace-nowrap font-display text-[17px] font-bold leading-tight text-brand-900">
                    {ORGANIZATION.name}
                  </h2>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-stone-600">
                    {ORGANIZATION.addressShort}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-stone-600">
                    {ORGANIZATION.mobile} • {ORGANIZATION.email}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
                  Stall Booking Receipt
                </p>
                <p className="mt-0.5 text-[10.5px] text-stone-500">
                  Date: {formatDate(todayISO())}
                </p>
              </div>
            </div>

            {/* Print-only event banner */}
            <div className="hidden rounded-xl border border-brand-900/15 bg-[#faf9f7] px-5 py-3.5 print:flex print:items-center print:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  Event
                </p>
                <p className="mt-0.5 text-sm font-semibold text-stone-900">
                  {TRADE_FAIR.name} — {TRADE_FAIR.dates.display}
                </p>
                <p className="text-[11px] text-stone-600">{TRADE_FAIR.venue.full}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  Booking Amount
                </p>
                <p className="mt-0.5 text-xl font-bold tabular-nums text-brand-900">
                  {formatAmount(booking.booking_amount)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.06] bg-[#faf9f7] px-4 py-3 print:hidden">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-stone-500">Booking Status</span>
                <Badge tone={statusTone(status)}>{status}</Badge>
              </div>
              <div className="w-full sm:w-40 print:hidden">
                <Select
                  aria-label="Update booking status"
                  compact
                  disabled={statusBusy}
                  value={status}
                  onChange={(event) => {
                    const next = event.target.value
                    if (CRM_BOOKING_STATUSES.includes(next as CrmBookingStatus)) {
                      onStatusChange(booking, next as CrmBookingStatus)
                    }
                  }}
                >
                  {statusOptionsFor(status).map((option) => (
                    <option
                      key={option}
                      value={option}
                      disabled={!CRM_BOOKING_STATUSES.includes(option as CrmBookingStatus)}
                    >
                      {option}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-x-8 print:gap-y-4 print:rounded-xl print:border print:border-stone-200 print:p-6">
              <DetailRow label="Firm Name" value={String(booking.firm_name ?? '')} />
              <DetailRow label="Contact Name" value={String(booking.contact_name ?? '')} />
              <div className="print:border-t print:border-stone-100 print:pt-3">
                <DetailRow label="Contact Mobile" value={String(booking.contact_mobile ?? '')} />
              </div>
              <div className="print:border-t print:border-stone-100 print:pt-3">
                <DetailRow label="Contact Email" value={String(booking.contact_email ?? '')} />
              </div>
              <div className="print:border-t print:border-stone-100 print:pt-3">
                <DetailRow
                  label="Stall"
                  value={[booking.booking_stall, booking.booking_stall_size]
                    .filter(Boolean)
                    .join(' • ')}
                />
              </div>
              <div className="print:border-t print:border-stone-100 print:pt-3">
                <DetailRow label="Booking Amount" value={formatAmount(booking.booking_amount)} />
              </div>
              <div className="sm:col-span-2 print:col-span-2 print:border-t print:border-stone-200 print:pt-3">
                <DetailRow label="Address" value={String(booking.address ?? '')} />
              </div>
              <div className="sm:col-span-2 print:col-span-2 print:border-t print:border-stone-100 print:pt-3">
                <DetailRow label="Remarks" value={String(booking.remarks ?? '')} />
              </div>
            </dl>

            {/* Print-only footer & signature */}
            <div className="hidden border-t border-stone-200 pt-8 print:flex print:items-end print:justify-between">
              <div className="text-[11px] text-stone-500">
                <p className="font-medium text-stone-700">{ORGANIZATION.websiteLabel}</p>
                <p>This is a system-generated stall booking summary.</p>
              </div>
              <div className="w-48 border-t border-stone-400 pt-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-stone-600">
                Authorized Signatory
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-black/[0.06] pt-4 max-sm:[&>*]:grow">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="size-3.5" /> Print
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pdfBusy}
              onClick={handleDownloadPdf}
            >
              {pdfBusy ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Download className="size-3.5" />
              )}
              {pdfBusy ? 'Generating...' : 'Download PDF'}
            </Button>
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button size="sm" onClick={() => onEdit(booking)}>
              <Pencil className="size-3.5" /> Edit Booking
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function BookingEditModal({
  open,
  booking,
  loading,
  loadError,
  onClose,
  onSaved,
}: {
  open: boolean
  booking: CrmBooking | null
  loading: boolean
  loadError: string | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [values, setValues] = useState<CrmBookingFormValues>(() =>
    bookingToFormValues(booking ?? {}),
  )
  const [fieldErrors, setFieldErrors] = useState<CrmBookingFieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Keep form synced when the modal opens with a freshly fetched booking.
  const syncKey = `${open}-${booking?.id ?? ''}-${booking?.updated_at ?? ''}`
  const [syncedKey, setSyncedKey] = useState('')
  if (open && !loading && booking && syncedKey !== syncKey) {
    setSyncedKey(syncKey)
    setValues(bookingToFormValues(booking))
    setFieldErrors({})
    setSubmitError(null)
  } else if (!open && syncedKey !== '') {
    setSyncedKey('')
  }

  function updateField<K extends keyof CrmBookingFormValues>(
    field: K,
    value: CrmBookingFormValues[K],
  ) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    )
  }

  const stallChoices = useMemo(() => {
    const current = values.booking_stall.trim()
    if (!current || STALL_OPTIONS.includes(current)) return STALL_OPTIONS
    return [current, ...STALL_OPTIONS]
  }, [values.booking_stall])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || booking?.id === undefined) return

    const errors = validateCrmBookingForm(values)
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) {
      setSubmitError(null)
      return
    }

    setSaving(true)
    setSubmitError(null)
    try {
      await updateCrmBooking(booking.id, values)
      onSaved('Booking updated successfully.')
      onClose()
    } catch (error) {
      setSubmitError(
        errorMessage(error, 'Could not update the booking. Please try again.'),
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title="Edit Booking"
      description={
        booking?.id !== undefined ? `Booking ID #${String(booking.id)}` : undefined
      }
      size="md"
      compact
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm font-medium text-stone-500">
          <Loader2 className="size-4 animate-spin" /> Loading booking details...
        </div>
      ) : loadError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
        >
          {loadError}
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          {submitError ? (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
            >
              {submitError}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">
            <Field label="Firm Name" required compact error={fieldErrors.firm_name}>
              <Input
                name="firm_name"
                required
                compact
                value={values.firm_name}
                onChange={(event) => updateField('firm_name', event.target.value)}
                placeholder="Firm / business name"
              />
            </Field>
            <Field label="Contact Name" required compact error={fieldErrors.contact_name}>
              <Input
                name="contact_name"
                required
                compact
                value={values.contact_name}
                onChange={(event) => updateField('contact_name', event.target.value)}
                placeholder="Contact person name"
              />
            </Field>
            <Field
              label="Contact Mobile"
              required
              compact
              error={fieldErrors.contact_mobile}
            >
              <Input
                name="contact_mobile"
                type="tel"
                inputMode="tel"
                required
                compact
                value={values.contact_mobile}
                onChange={(event) => updateField('contact_mobile', event.target.value)}
                placeholder="+91 98XXXXXXXX"
              />
            </Field>
            <Field label="Contact Email" required compact error={fieldErrors.contact_email}>
              <Input
                name="contact_email"
                type="email"
                inputMode="email"
                required
                compact
                value={values.contact_email}
                onChange={(event) => updateField('contact_email', event.target.value)}
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Booking Stall" required compact error={fieldErrors.booking_stall}>
              <Select
                name="booking_stall"
                required
                compact
                value={values.booking_stall}
                onChange={(event) => updateField('booking_stall', event.target.value)}
              >
                <option value="">Select a stall</option>
                {stallChoices.map((stall) => (
                  <option key={stall} value={stall}>
                    {stall}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Booking Amount (₹)"
              required
              compact
              error={fieldErrors.booking_amount}
            >
              <Input
                name="booking_amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="1"
                required
                compact
                value={values.booking_amount}
                onChange={(event) => updateField('booking_amount', event.target.value)}
                placeholder="50000"
              />
            </Field>
            <Field
              label="Booking Status"
              required
              compact
              error={fieldErrors.booking_status}
              className="sm:col-span-2"
            >
              <Select
                name="booking_status"
                required
                compact
                value={values.booking_status}
                onChange={(event) =>
                  updateField('booking_status', event.target.value as CrmBookingStatus)
                }
              >
                {CRM_BOOKING_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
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
              placeholder="Additional remarks (optional)"
            />
          </Field>

          <div className="flex flex-wrap justify-end gap-2 pt-2 max-sm:[&>*]:grow">
            <Button variant="outline" size="sm" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}

export function BookingsPage() {
  const session = getCrmSession()
  const allowed = isCrmAdmin(session)

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)

  const [busyId, setBusyId] = useState<string | null>(null)
  const [viewState, setViewState] = useState<{
    open: boolean
    booking: CrmBooking | null
    loading: boolean
    error: string | null
  }>({ open: false, booking: null, loading: false, error: null })
  const [editState, setEditState] = useState<{
    open: boolean
    booking: CrmBooking | null
    loading: boolean
    error: string | null
  }>({ open: false, booking: null, loading: false, error: null })
  const [deleteTarget, setDeleteTarget] = useState<CrmBooking | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [query])

  const loaderKey = allowed
    ? `crm-bookings:${debouncedQuery}|${statusFilter}|${page}`
    : 'crm-bookings-denied'

  const { data, error, reload } = useLoader<CrmBookingPage>(
    () =>
      allowed
        ? fetchCrmBookings({
            search: debouncedQuery || undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            page,
            per_page: 10,
          })
        : Promise.resolve({ items: [], currentPage: 1, lastPage: 1, perPage: 10, total: 0 }),
    loaderKey,
  )

  if (!allowed) {
    return <Navigate to={ROUTES.crm} replace />
  }

  const rows = data?.items ?? []
  const total = data?.total ?? 0
  const currentPage = data?.currentPage ?? page
  const lastPage = data?.lastPage ?? 1
  const perPage = data?.perPage ?? 10
  const hasFilters = Boolean(query.trim()) || statusFilter !== 'all'

  async function openView(booking: CrmBooking) {
    setViewState({ open: true, booking, loading: booking.id !== undefined, error: null })
    if (booking.id === undefined) return
    try {
      const fresh = await fetchCrmBookingById(booking.id)
      setViewState({ open: true, booking: { ...booking, ...fresh }, loading: false, error: null })
    } catch (err) {
      setViewState({
        open: true,
        booking,
        loading: false,
        error: errorMessage(err, 'Could not load booking details.'),
      })
    }
  }

  async function openEdit(booking: CrmBooking) {
    setViewState((prev) => ({ ...prev, open: false }))
    setEditState({
      open: true,
      booking,
      loading: booking.id !== undefined,
      error: null,
    })
    if (booking.id === undefined) return
    try {
      const fresh = await fetchCrmBookingById(booking.id)
      setEditState({
        open: true,
        booking: { ...booking, ...fresh },
        loading: false,
        error: null,
      })
    } catch (err) {
      setEditState({
        open: true,
        booking,
        loading: false,
        error: errorMessage(err, 'Could not load booking details.'),
      })
    }
  }

  async function handleStatusChange(booking: CrmBooking, nextStatus: CrmBookingStatus) {
    if (booking.id === undefined) return
    const current = displayBookingStatus(booking.booking_status)
    if (nextStatus === current) return
    const idKey = String(booking.id)
    setBusyId(idKey)
    try {
      await updateCrmBookingStatus(booking.id, nextStatus)
      toast.success(`Booking status updated to ${nextStatus}.`)
      setViewState((prev) =>
        prev.open && String(prev.booking?.id) === idKey
          ? { ...prev, booking: { ...prev.booking, booking_status: nextStatus } }
          : prev,
      )
      reload()
    } catch (err) {
      toast.error(errorMessage(err, 'Could not update booking status.'))
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget
    if (!target || target.id === undefined) return
    const idKey = String(target.id)
    setBusyId(idKey)
    try {
      await deleteCrmBooking(target.id)
      toast.success('Booking deleted successfully.')
      reload()
    } catch (err) {
      toast.error(errorMessage(err, 'Could not delete booking.'))
    } finally {
      setBusyId(null)
    }
  }

  function renderActions(booking: CrmBooking, compact = false) {
    const idKey = booking.id !== undefined ? String(booking.id) : ''
    const busy = busyId === idKey
    const iconButtonClass = compact ? 'px-2.5' : 'h-8! w-8! p-0!'
    return (
      <div
        className={
          compact
            ? 'flex grow flex-wrap items-center gap-1.5 [&>*]:grow'
            : 'flex items-center justify-end gap-1'
        }
      >
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => openView(booking)}
          aria-label={`View ${booking.firm_name ?? 'booking'}`}
          title="View"
          className={iconButtonClass}
        >
          <Eye className="size-4" />
          {compact ? 'View' : null}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => openEdit(booking)}
          aria-label={`Edit ${booking.firm_name ?? 'booking'}`}
          title="Edit"
          className={iconButtonClass}
        >
          <Pencil className="size-4" />
          {compact ? 'Edit' : null}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => setDeleteTarget(booking)}
          aria-label={`Delete ${booking.firm_name ?? 'booking'}`}
          title="Delete"
          className={`${iconButtonClass} text-red-600 hover:bg-red-50 hover:text-red-700`}
        >
          <Trash2 className="size-4" />
          {compact ? 'Delete' : null}
        </Button>
      </div>
    )
  }

  return (
    <div>
      <CrmPageHeader
        title="Bookings"
        description="View and manage Trade Fair stall bookings, edit details, and update approval status."
        actions={
          <Button variant="outline" size="sm" onClick={reload}>
            <RefreshCw className="size-3.5" /> Refresh
          </Button>
        }
      />

      <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-soft sm:p-5">
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-black/[0.05] bg-[#faf9f7] p-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-sm">
            <span className="sr-only">Search bookings</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-500" />
            <Input
              name="bookings_search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by firm, contact, mobile, email..."
              className="bg-white pl-9"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full sm:w-40">
              <Select
                name="booking_status_filter"
                aria-label="Filter by booking status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value)
                  setPage(1)
                }}
                className="[&>div]:w-full [&>div]:min-w-0 [&>div]:flex-row [&>div]:items-center"
              >
                <option value="all">All statuses</option>
                {FILTER_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
            </div>
            {hasFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery('')
                  setDebouncedQuery('')
                  setStatusFilter('all')
                  setPage(1)
                }}
              >
                <X className="size-3.5" /> Clear
              </Button>
            ) : null}
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-xs font-semibold text-stone-600">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              {total} {total === 1 ? 'record' : 'records'}
            </span>
          </div>
        </div>

        {error ? (
          <PageError
            message="Could not load bookings. Please try again."
            onRetry={reload}
          />
        ) : data === null ? (
          <CrmTableSkeleton rows={6} columns={7} label="Loading bookings..." />
        ) : rows.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center">
            <p className="text-sm font-semibold text-stone-600">
              {hasFilters ? 'No bookings match your filters.' : 'No bookings found.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] table-fixed text-left text-sm">
                <colgroup>
                  <col style={{ width: '3.5rem' }} />
                  <col style={{ width: '22%' }} />
                  <col style={{ width: '22%' }} />
                  <col style={{ width: '13%' }} />
                  <col style={{ width: '11%' }} />
                  <col style={{ width: '8.5rem' }} />
                  <col style={{ width: '7.5rem' }} />
                </colgroup>
                <thead>
                  <tr className="border-b border-black/[0.06] bg-[#faf9f7] text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                    <th className="rounded-l-xl px-3 py-3">SL</th>
                    <th className="px-3 py-3">Firm</th>
                    <th className="px-3 py-3">Contact</th>
                    <th className="px-3 py-3">Stall</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="rounded-r-xl px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((booking, index) => {
                    const status = displayBookingStatus(booking.booking_status)
                    const idKey = booking.id !== undefined ? String(booking.id) : ''
                    const busy = busyId === idKey
                    const slNo = (currentPage - 1) * perPage + index + 1
                    return (
                      <tr
                        key={`${booking.id ?? index}-${index}`}
                        className="border-b border-black/[0.04] transition last:border-0 hover:bg-[#faf9f7]"
                      >
                        <td className="px-3 py-3 text-xs font-semibold text-stone-500">
                          {slNo}
                        </td>
                        <td className="px-3 py-3">
                          <span className="block truncate font-semibold text-stone-900">
                            {booking.firm_name || '—'}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="block truncate font-medium text-stone-900">
                            {booking.contact_name || '—'}
                          </span>
                          <span className="block truncate text-xs text-stone-500">
                            {[booking.contact_mobile, booking.contact_email]
                              .filter(Boolean)
                              .join(' • ') || '—'}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="block truncate font-medium text-stone-800">
                            {booking.booking_stall || '—'}
                          </span>
                          {booking.booking_stall_size ? (
                            <span className="block truncate text-xs text-stone-500">
                              {booking.booking_stall_size}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-3 font-semibold tabular-nums text-stone-800">
                          {formatAmount(booking.booking_amount)}
                        </td>
                        <td className="px-3 py-3">
                          <Select
                            aria-label={`Status for ${booking.firm_name ?? 'booking'}`}
                            compact
                            disabled={busy}
                            value={status}
                            onChange={(event) => {
                              const next = event.target.value
                              if (CRM_BOOKING_STATUSES.includes(next as CrmBookingStatus)) {
                                handleStatusChange(booking, next as CrmBookingStatus)
                              }
                            }}
                          >
                            {statusOptionsFor(status).map((option) => (
                              <option
                                key={option}
                                value={option}
                                disabled={
                                  !CRM_BOOKING_STATUSES.includes(option as CrmBookingStatus)
                                }
                              >
                                {option}
                              </option>
                            ))}
                          </Select>
                        </td>
                        <td className="px-3 py-3">{renderActions(booking)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {rows.map((booking, index) => {
                const status = displayBookingStatus(booking.booking_status)
                const idKey = booking.id !== undefined ? String(booking.id) : ''
                const busy = busyId === idKey
                const slNo = (currentPage - 1) * perPage + index + 1
                return (
                  <article
                    key={`${booking.id ?? index}-m`}
                    className="rounded-2xl border border-black/[0.06] bg-[#faf9f7] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                          #{slNo}
                          {booking.id !== undefined ? ` • ID ${booking.id}` : ''}
                        </p>
                        <h2 className="mt-1 break-words font-display text-lg font-semibold text-stone-900">
                          {booking.firm_name || '—'}
                        </h2>
                      </div>
                      <Badge tone={statusTone(status)} className="shrink-0">
                        {status}
                      </Badge>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs [&_dd]:min-w-0 [&_dd]:break-words">
                      <div>
                        <dt className="font-bold uppercase tracking-wide text-stone-500">
                          Contact
                        </dt>
                        <dd className="mt-0.5 text-stone-900">
                          {booking.contact_name || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-bold uppercase tracking-wide text-stone-500">
                          Mobile
                        </dt>
                        <dd className="mt-0.5 text-stone-900">
                          {booking.contact_mobile || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-bold uppercase tracking-wide text-stone-500">
                          Stall
                        </dt>
                        <dd className="mt-0.5 text-stone-900">
                          {booking.booking_stall || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-bold uppercase tracking-wide text-stone-500">
                          Amount
                        </dt>
                        <dd className="mt-0.5 font-semibold tabular-nums text-stone-900">
                          {formatAmount(booking.booking_amount)}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-3">
                      <Select
                        aria-label={`Status for ${booking.firm_name ?? 'booking'}`}
                        compact
                        disabled={busy}
                        value={status}
                        onChange={(event) => {
                          const next = event.target.value
                          if (CRM_BOOKING_STATUSES.includes(next as CrmBookingStatus)) {
                            handleStatusChange(booking, next as CrmBookingStatus)
                          }
                        }}
                      >
                        {statusOptionsFor(status).map((option) => (
                          <option
                            key={option}
                            value={option}
                            disabled={
                              !CRM_BOOKING_STATUSES.includes(option as CrmBookingStatus)
                            }
                          >
                            {option}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-black/[0.06] pt-3">
                      {renderActions(booking, true)}
                    </div>
                  </article>
                )
              })}
            </div>

            {lastPage > 1 ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-4 text-xs text-stone-600">
                <span>
                  Page <strong>{currentPage}</strong> of <strong>{lastPage}</strong> ({total} total)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="size-3.5" /> Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= lastPage}
                    onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                  >
                    Next <ChevronRight className="size-3.5" />
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>

      <BookingViewModal
        open={viewState.open}
        booking={viewState.booking}
        loading={viewState.loading}
        error={viewState.error}
        statusBusy={busyId !== null && busyId === String(viewState.booking?.id ?? '')}
        onClose={() => setViewState((prev) => ({ ...prev, open: false }))}
        onEdit={openEdit}
        onStatusChange={handleStatusChange}
      />

      <BookingEditModal
        open={editState.open}
        booking={editState.booking}
        loading={editState.loading}
        loadError={editState.error}
        onClose={() => setEditState((prev) => ({ ...prev, open: false }))}
        onSaved={(message) => {
          toast.success(message)
          reload()
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete booking"
        message={`Are you sure you want to delete the booking for "${deleteTarget?.firm_name || 'this firm'}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
