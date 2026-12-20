import { useEffect, useMemo, useState } from 'react'
import { Loader2, Star } from 'lucide-react'
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui'
import { Switch } from '@/components/ui/liquid-glass/controls/Switch'
import { ApiError } from '@/lib/http-client'
import {
  createCategory,
  createClient,
  createGallery,
  createTestimonial,
  contentImageUrl,
  fetchPageOneOptions,
  updateCategory,
  updateClient,
  updateGallery,
  updateTestimonial,
} from '../api/content.api'
import type {
  CrmCategory,
  CrmClient,
  CrmGalleryItem,
  CrmTestimonial,
} from '../types'

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback
}

function ModalFooter({
  loading,
  onCancel,
  onSubmit,
  submitLabel,
}: {
  loading: boolean
  onCancel: () => void
  onSubmit: () => void
  submitLabel: string
}) {
  return (
    <div className="mt-5 flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button size="sm" onClick={onSubmit} disabled={loading}>
        {loading ? <Loader2 className="size-3.5 animate-spin" /> : null}
        {loading ? 'Saving...' : submitLabel}
      </Button>
    </div>
  )
}

function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
    >
      {message}
    </p>
  )
}

// ---------------------------------------------------------------------------
// Category
// ---------------------------------------------------------------------------

export function CategoryModal({
  open,
  item,
  onClose,
  onSaved,
}: {
  open: boolean
  item: CrmCategory | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [name, setName] = useState('')
  const [status, setStatus] = useState('Active')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(String(item?.category_name ?? ''))
    const raw = String(item?.category_status ?? 'Active').toLowerCase()
    setStatus(raw === '0' || raw === 'inactive' ? 'Inactive' : 'Active')
    setError(null)
  }, [open, item])

  async function handleSubmit() {
    if (!name.trim()) {
      setError('Category name is required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      if (item?.id !== undefined) {
        await updateCategory(item.id, { category_name: name, category_status: status })
        onSaved('Category updated successfully.')
      } else {
        await createCategory({ category_name: name, category_status: status })
        onSaved('Category created successfully.')
      }
      onClose()
    } catch (err) {
      setError(errorMessage(err, 'Could not save the category. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Edit Category' : 'New Category'}
      size="sm"
      compact
    >
      <ErrorBanner message={error} />
      <div className="grid gap-3">
        <Field label="Category Name" required compact>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Samaj News"
            compact
          />
        </Field>
        {item ? (
          <Field label="Status" compact>
            <div className="flex items-center gap-3">
              <Switch
                checked={status === 'Active'}
                onChange={(checked) => setStatus(checked ? 'Active' : 'Inactive')}
                label=""
                size="sm"
                color="#a8283c"
              />
              <span
                className={`text-xs font-semibold ${
                  status === 'Active' ? 'text-green-700' : 'text-muted'
                }`}
              >
                {status === 'Active' ? 'Active' : 'Inactive'}
              </span>
            </div>
          </Field>
        ) : null}
      </div>
      <ModalFooter
        loading={loading}
        onCancel={onClose}
        onSubmit={handleSubmit}
        submitLabel={item ? 'Update Category' : 'Create Category'}
      />
    </Modal>
  )
}

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

function clientImage(item: CrmClient | null): string | undefined {
  if (!item || typeof item.clients_image !== 'string') return undefined
  return contentImageUrl('client', [], String(item.id ?? ''), item.clients_image)
}

export function ClientModal({
  open,
  item,
  onClose,
  onSaved,
}: {
  open: boolean
  item: CrmClient | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [name, setName] = useState('')
  const [status, setStatus] = useState('Active')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(String(item?.clients_name ?? ''))
    const raw = String(item?.clients_status ?? 'Active').toLowerCase()
    setStatus(raw === '0' || raw === 'inactive' ? 'Inactive' : 'Active')
    setFile(null)
    setPreview(clientImage(item) ?? null)
    setError(null)
  }, [open, item])

  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  async function handleSubmit() {
    if (!name.trim()) {
      setError('Client name is required.')
      return
    }
    if (!item && !file) {
      setError('Client image is required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      if (item?.id !== undefined) {
        await updateClient(item.id, {
          clients_name: name,
          clients_image: file,
          clients_status: status,
        })
        onSaved('Client updated successfully.')
      } else {
        await createClient({ clients_name: name, clients_image: file, clients_status: status })
        onSaved('Client created successfully.')
      }
      onClose()
    } catch (err) {
      setError(errorMessage(err, 'Could not save the client. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Edit Client' : 'New Client'}
      size="sm"
      compact
    >
      <ErrorBanner message={error} />
      <div className="grid gap-3">
        <Field label="Client Name" required compact>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Client or partner name"
            compact
          />
        </Field>
        <Field label={item ? 'Replace Image' : 'Client Image'} required={!item} compact>
          <Input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const next = event.target.files?.[0] ?? null
              setFile(next)
              setPreview(next ? URL.createObjectURL(next) : clientImage(item) ?? null)
            }}
          />
        </Field>
        {preview ? (
          <div className="grid h-28 place-items-center overflow-hidden rounded-xl border border-brand-900/10 bg-cream-50 p-2">
            <img src={preview} alt="Client preview" className="max-h-full max-w-full object-contain" />
          </div>
        ) : null}
        {item ? (
          <Field label="Status" compact>
            <Select value={status} onChange={(event) => setStatus(event.target.value)} compact>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </Field>
        ) : null}
      </div>
      <ModalFooter
        loading={loading}
        onCancel={onClose}
        onSubmit={handleSubmit}
        submitLabel={item ? 'Update Client' : 'Create Client'}
      />
    </Modal>
  )
}

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------

export function GalleryModal({
  open,
  item,
  onClose,
  onSaved,
}: {
  open: boolean
  item: CrmGalleryItem | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [files, setFiles] = useState<File[]>([])
  const [status, setStatus] = useState('Active')
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const existingPreview = useMemo(() => {
    if (!item || typeof item.gallery_image !== 'string') return null
    return contentImageUrl('gallery', [], String(item.id ?? ''), item.gallery_image) ?? null
  }, [item])

  useEffect(() => {
    if (!open) return
    const raw = String(item?.gallery_status ?? 'Active').toLowerCase()
    setStatus(raw === '0' || raw === 'inactive' ? 'Inactive' : 'Active')
    setFiles([])
    setPreview(null)
    setError(null)
  }, [open, item])

  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const shownPreview = preview ?? existingPreview

  async function handleSubmit() {
    if (!item && files.length === 0) {
      setError('Select at least one image to upload.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      if (item?.id !== undefined) {
        await updateGallery(item.id, { gallery_images: files, gallery_status: status })
        onSaved('Gallery image updated successfully.')
      } else {
        await createGallery({ gallery_images: files, gallery_status: status })
        onSaved(
          files.length > 1
            ? `${files.length} gallery images uploaded successfully.`
            : 'Gallery image uploaded successfully.',
        )
      }
      onClose()
    } catch (err) {
      setError(errorMessage(err, 'Could not save the gallery image. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Edit Gallery Image' : 'Upload Gallery Images'}
      size="sm"
      compact
    >
      <ErrorBanner message={error} />
      <div className="grid gap-3">
        <Field
          label={item ? 'Replace Image' : 'Gallery Images'}
          required={!item}
          hint={item ? undefined : 'Select one or more images to upload together.'}
          compact
        >
          <Input
            type="file"
            accept="image/*"
            multiple={!item}
            onChange={(event) => {
              const selected = Array.from(event.target.files ?? [])
              setFiles(selected)
              setPreview(selected[0] ? URL.createObjectURL(selected[0]) : null)
            }}
          />
        </Field>
        {!item && files.length > 1 ? (
          <p className="text-xs font-semibold text-ink-soft">{files.length} images selected</p>
        ) : null}
        {shownPreview ? (
          <div className="overflow-hidden rounded-xl border border-brand-900/10 bg-cream-50">
            <img src={shownPreview} alt="Gallery preview" className="aspect-video w-full object-cover" />
          </div>
        ) : null}
        {item ? (
          <Field label="Status" compact>
            <Select value={status} onChange={(event) => setStatus(event.target.value)} compact>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </Field>
        ) : null}
      </div>
      <ModalFooter
        loading={loading}
        onCancel={onClose}
        onSubmit={handleSubmit}
        submitLabel={item ? 'Update Image' : 'Upload Images'}
      />
    </Modal>
  )
}

// ---------------------------------------------------------------------------
// Testimonial
// ---------------------------------------------------------------------------

export function TestimonialModal({
  open,
  item,
  onClose,
  onSaved,
}: {
  open: boolean
  item: CrmTestimonial | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [pageOne, setPageOne] = useState<Array<{ value: string; label: string }>>([])
  const [loadingPages, setLoadingPages] = useState(false)
  const [forPage, setForPage] = useState('')
  const [clientName, setClientName] = useState('')
  const [description, setDescription] = useState('')
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [status, setStatus] = useState('Active')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    setForPage(String(item?.testimonial_for ?? ''))
    setClientName(String(item?.testimonial_client_name ?? ''))
    setDescription(String(item?.testimonial_description ?? ''))
    const parsed = Number(item?.testimonial_rating)
    setRating(Number.isFinite(parsed) && parsed > 0 ? Math.min(5, Math.round(parsed)) : 5)
    const raw = String(item?.testimonial_status ?? 'Active').toLowerCase()
    setStatus(raw === '0' || raw === 'inactive' ? 'Inactive' : 'Active')
    setError(null)
    setHoverRating(0)
  }, [open, item])

  useEffect(() => {
    if (!open) return
    let active = true
    setLoadingPages(true)
    fetchPageOneOptions()
      .then((options) => {
        if (active) setPageOne(options)
      })
      .finally(() => {
        if (active) setLoadingPages(false)
      })
    return () => {
      active = false
    }
  }, [open])

  const pages = useMemo(() => {
    if (forPage && !pageOne.some((option) => option.value === forPage)) {
      return [...pageOne, { value: forPage, label: forPage }]
    }
    return pageOne
  }, [pageOne, forPage])

  const shownRating = hoverRating || rating

  async function handleSubmit() {
    if (!forPage.trim()) {
      setError('Please select the page this testimonial belongs to.')
      return
    }
    if (!clientName.trim() || !description.trim()) {
      setError('Client name and testimonial description are required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const values = {
        testimonial_for: forPage,
        testimonial_client_name: clientName,
        testimonial_description: description,
        testimonial_rating: String(rating),
        testimonial_status: status,
      }
      if (item?.id !== undefined) {
        await updateTestimonial(item.id, values)
        onSaved('Testimonial updated successfully.')
      } else {
        await createTestimonial(values)
        onSaved('Testimonial created successfully.')
      }
      onClose()
    } catch (err) {
      setError(errorMessage(err, 'Could not save the testimonial. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Edit Testimonial' : 'New Testimonial'}
      size="sm"
      compact
    >
      <ErrorBanner message={error} />
      <div className="grid gap-3">
        <Field label="Testimonial Page" required compact>
          <Select
            value={forPage}
            onChange={(event) => setForPage(event.target.value)}
            disabled={loadingPages}
            compact
          >
            <option value="">{loadingPages ? 'Loading pages...' : 'Select page'}</option>
            {pages.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Client Name" required compact>
          <Input
            value={clientName}
            onChange={(event) => setClientName(event.target.value)}
            placeholder="Name shown with the testimonial"
            compact
          />
        </Field>
        <Field label="Rating" compact>
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} star${value === 1 ? '' : 's'}`}
                onClick={() => setRating(value)}
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(0)}
                className="rounded p-0.5 transition"
              >
                <Star
                  className={`size-5 ${
                    value <= shownRating ? 'fill-gold-500 text-gold-500' : 'text-brand-900/25'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-semibold text-ink-soft">{rating}/5</span>
          </div>
        </Field>
        <Field label="Description" required compact>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What did the client say?"
            rows={3}
          />
        </Field>
        {item ? (
          <Field label="Status" compact>
            <Select value={status} onChange={(event) => setStatus(event.target.value)} compact>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </Field>
        ) : null}
      </div>
      <ModalFooter
        loading={loading}
        onCancel={onClose}
        onSubmit={handleSubmit}
        submitLabel={item ? 'Update Testimonial' : 'Create Testimonial'}
      />
    </Modal>
  )
}
