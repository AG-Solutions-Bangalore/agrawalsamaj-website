import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Copy, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { PageError } from '@/components/common'
import { Badge, Button, Card, ConfirmDialog } from '@/components/ui'
import { Switch } from '@/components/ui/liquid-glass/controls/Switch'
import { toast } from '@/components/ui/app-toaster'
import { ROUTES, buildRoutePath } from '@/constants'
import { ApiError } from '@/lib/http-client'
import { cn, formatDate } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import {
  contentImageUrl,
  deleteBlog,
  deleteCategory,
  deleteClient,
  deleteFaq,
  deleteGallery,
  deleteTestimonial,
  fetchCrmContent,
  normalizeContentStatus,
  updateBlogStatus,
  updateCategoryStatus,
  updateClientStatus,
  updateFaqStatus,
  updateGalleryStatus,
  updateTestimonialStatus,
} from '../api/content.api'
import { getCrmSession, isCrmSuperAdmin } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmCardsSkeleton } from '../components/skeletons'
import {
  CategoryModal,
  ClientModal,
  GalleryModal,
  TestimonialModal,
} from '../components/ContentModals'
import type {
  CrmBlog,
  CrmCategory,
  CrmClient,
  CrmContentKind,
  CrmFaqGroup,
  CrmGalleryItem,
  CrmImageUrlEntry,
  CrmTestimonial,
} from '../types'

interface WebsiteContentPageProps {
  kind: CrmContentKind
}

const CONTENT_META: Record<CrmContentKind, { title: string; description: string }> = {
  blog: {
    title: 'Blog',
    description: 'Website blog posts fetched from the CRM content service.',
  },
  client: {
    title: 'Client',
    description: 'Client logos and names displayed on the website.',
  },
  gallery: {
    title: 'Blog Gallery',
    description: 'Gallery images available to the website.',
  },
  testimonial: {
    title: 'Testimonial',
    description: 'Testimonials published on the website.',
  },
  faq: {
    title: 'FAQ',
    description: 'Frequently asked questions grouped by audience.',
  },
  category: {
    title: 'Category',
    description: 'Blog categories configured in the website CRM.',
  },
}

interface CardActions {
  onEdit: (item: never) => void
  onToggleStatus: (item: never) => void
  onDelete: (item: never) => void
  busyId: string | null
  statusResetKey: number
}

function itemId(item: unknown, index: number): string {
  const raw = (item as { id?: string | number })?.id
  return raw !== undefined && raw !== null ? String(raw) : `row-${index}`
}

function statusTone(status: unknown): 'green' | 'neutral' {
  return normalizeContentStatus(status) === 'Active' ? 'green' : 'neutral'
}

function statusLabel(status: unknown): string {
  if (status === null || status === undefined || status === '') return 'Unknown'
  const value = String(status).toLowerCase()
  if (value === '1' || value === 'active' || value === 'yes') return 'Active'
  if (value === '0' || value === 'inactive' || value === 'no') return 'Inactive'
  return String(status)
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to legacy copy
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

function EmptyState({
  message,
  onCreate,
}: {
  message: string
  onCreate: () => void
}) {
  return (
    <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center">
      <p className="text-sm font-semibold text-stone-600">{message}</p>
      <Button size="sm" className="mt-4" onClick={onCreate}>
        <Plus className="size-3.5" /> Create New
      </Button>
    </div>
  )
}

function RowActions({
  id,
  status,
  busyId,
  statusResetKey,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  id: string
  status: unknown
  busyId: string | null
  statusResetKey: number
  onEdit: () => void
  onToggleStatus: () => void
  onDelete: () => void
}) {
  const active = normalizeContentStatus(status) === 'Active'
  const busy = busyId === id
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Switch
        key={`${id}-${statusResetKey}`}
        checked={active}
        disabled={busy}
        size="sm"
        color="#8e1b2e"
        label={busy ? 'Updating...' : active ? 'Active' : 'Inactive'}
        onChange={(next) => {
          if (next !== active) onToggleStatus()
        }}
      />
      <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 rounded-full border border-black/[0.07] bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
        >
          <Pencil className="size-3" /> Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete"
          className="inline-flex items-center gap-1 rounded-full border border-red-200/70 bg-white px-3 py-1.5 text-[11px] font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50"
        >
          <Trash2 className="size-3" /> Delete
        </button>
      </div>
    </div>
  )
}

function ContentImage({
  src,
  alt,
  className,
  fallback = 'No image',
}: {
  src?: string
  alt: string
  className?: string
  fallback?: string
}) {
  if (!src) {
    return (
      <div className="grid size-full place-items-center bg-stone-100 text-[10px] font-semibold text-stone-500">
        {fallback}
      </div>
    )
  }
  return <img src={src} alt={alt} className={className} loading="lazy" />
}

function BlogList({
  items,
  imageUrls,
  actions,
}: {
  items: CrmBlog[]
  imageUrls: CrmImageUrlEntry[]
  actions: CardActions
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item, index) => {
        const id = itemId(item, index)
        const image = contentImageUrl(
          'blog',
          imageUrls,
          String(item.id ?? index),
          item.blog_banner_image ?? item.blog_image,
        )
        const categories = Array.isArray(item.categories)
          ? item.categories
              .map((entry) =>
                typeof entry === 'string' ? entry : entry?.category_name ?? '',
              )
              .filter(Boolean)
              .join(', ')
          : typeof item.categories === 'string'
            ? item.categories
            : ''
        return (
          <Card
            key={id}
            className="overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-card"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
              <ContentImage
                src={image}
                alt={item.blog_banner_image_alt || item.blog_title || 'Blog image'}
                className="size-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] shadow-sm ring-1 ring-black/10',
                    normalizeContentStatus(item.blog_status) === 'Active'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-stone-700/90 text-white backdrop-blur-sm',
                  )}
                >
                  {statusLabel(item.blog_status)}
                </span>
                {item.blog_featured === '1' || item.blog_featured === 'Yes' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-900 shadow-sm ring-1 ring-black/10">
                    Featured
                  </span>
                ) : null}
                {item.blog_front === '1' || item.blog_front === 'Yes' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm ring-1 ring-black/10">
                    Front
                  </span>
                ) : null}
              </div>
            </div>
            <div className="p-4">
              <h2 className="font-display text-lg font-semibold text-stone-900">
                {item.blog_title || 'Untitled post'}
              </h2>
              {item.blog_slug ? (
                <p className="mt-0.5 break-all text-[11px] font-semibold text-stone-500">
                  /{item.blog_slug}
                </p>
              ) : null}
              {categories ? (
                <p className="mt-1 text-xs font-semibold text-brand-700">{categories}</p>
              ) : null}
              {item.blog_short_description ? (
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-stone-600">
                  {item.blog_short_description}
                </p>
              ) : null}
              {item.blog_created_date ? (
                <p className="mt-3 text-[11px] text-stone-500">
                  {formatDate(String(item.blog_created_date))}
                </p>
              ) : null}
              <div className="mt-3 border-t border-black/[0.06] pt-3">
                <RowActions
                  id={id}
                  status={item.blog_status}
                  busyId={actions.busyId}
                  statusResetKey={actions.statusResetKey}
                  onEdit={() => actions.onEdit(item as never)}
                  onToggleStatus={() => actions.onToggleStatus(item as never)}
                  onDelete={() => actions.onDelete(item as never)}
                />
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function ClientList({
  items,
  imageUrls,
  actions,
}: {
  items: CrmClient[]
  imageUrls: CrmImageUrlEntry[]
  actions: CardActions
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3">
        <div>
          <h2 className="font-display text-base font-semibold text-stone-900">Client List</h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Client logos and names displayed on the website.
          </p>
        </div>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600">
          {items.length} {items.length === 1 ? 'client' : 'clients'}
        </span>
      </div>
      <ul className="divide-y divide-black/[0.06]">
        {items.map((item, index) => {
          const id = itemId(item, index)
          const image = contentImageUrl(
            'client',
            imageUrls,
            String(item.id ?? index),
            item.clients_image,
          )
          return (
            <li
              key={id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 transition hover:bg-[#faf9f7]"
            >
              <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-black/[0.06] bg-[#faf9f7]">
                <ContentImage
                  src={image}
                  alt={item.clients_name || 'Client'}
                  className="size-full object-contain p-1"
                  fallback=""
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-base font-semibold text-stone-900">
                  {item.clients_name || 'Unnamed client'}
                </h3>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {item.id !== undefined ? `ID ${String(item.id)}` : ''}
                  {actions.busyId === id ? ' · Updating...' : ''}
                </p>
              </div>
              <Badge tone={statusTone(item.clients_status)}>
                {statusLabel(item.clients_status)}
              </Badge>
              <div className="w-full sm:w-auto sm:min-w-[15rem]">
                <RowActions
                  id={id}
                  status={item.clients_status}
                  busyId={actions.busyId}
                  statusResetKey={actions.statusResetKey}
                  onEdit={() => actions.onEdit(item as never)}
                  onToggleStatus={() => actions.onToggleStatus(item as never)}
                  onDelete={() => actions.onDelete(item as never)}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function GalleryList({
  items,
  imageUrls,
  actions,
}: {
  items: CrmGalleryItem[]
  imageUrls: CrmImageUrlEntry[]
  actions: CardActions
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  async function handleCopy(id: string, url: string | undefined) {
    if (!url) {
      toast.error('No image URL available to copy.')
      return
    }
    const ok = await copyToClipboard(url)
    if (!ok) {
      toast.error('Could not copy image URL. Please try again.')
      return
    }
    setCopiedId(id)
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current))
    }, 1600)
    toast.success('Gallery image URL copied.')
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3">
        <div>
          <h2 className="font-display text-base font-semibold text-stone-900">Gallery List</h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Copy any image URL to use it directly on the website.
          </p>
        </div>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600">
          {items.length} {items.length === 1 ? 'image' : 'images'}
        </span>
      </div>
      <ul className="divide-y divide-black/[0.06]">
        {items.map((item, index) => {
          const id = itemId(item, index)
          const image = contentImageUrl(
            'gallery',
            imageUrls,
            String(item.id ?? index),
            item.gallery_image,
          )
          const copied = copiedId === id
          return (
            <li
              key={id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 transition hover:bg-[#faf9f7]"
            >
              <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-black/[0.06] bg-stone-100">
                <ContentImage
                  src={image}
                  alt={`Gallery image ${index + 1}`}
                  className="size-full object-cover"
                  fallback=""
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-base font-semibold text-stone-900">
                  {typeof item.gallery_image === 'string' ? item.gallery_image : `Gallery #${index + 1}`}
                </h3>
                <p className="mt-0.5 truncate text-[11px] text-stone-500" title={image}>
                  {image || `ID ${String(item.id ?? index)}`}
                </p>
              </div>
              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:contents">
                <button
                  type="button"
                  onClick={() => handleCopy(id, image)}
                  disabled={!image}
                  aria-label="Copy image URL"
                  title={image ? 'Copy image URL' : 'No image URL available'}
                  className="inline-flex items-center gap-1 rounded-full border border-black/[0.07] bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                  {copied ? 'Copied' : 'Copy URL'}
                </button>
                <Badge tone={statusTone(item.gallery_status)}>
                  {statusLabel(item.gallery_status)}
                </Badge>
              </div>
              <div className="w-full sm:w-auto sm:min-w-[15rem]">
                <RowActions
                  id={id}
                  status={item.gallery_status}
                  busyId={actions.busyId}
                  statusResetKey={actions.statusResetKey}
                  onEdit={() => actions.onEdit(item as never)}
                  onToggleStatus={() => actions.onToggleStatus(item as never)}
                  onDelete={() => actions.onDelete(item as never)}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function TestimonialList({
  items,
  actions,
}: {
  items: CrmTestimonial[]
  actions: CardActions
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item, index) => {
        const id = itemId(item, index)
        return (
          <Card key={id} className="p-5 transition duration-300 hover:shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="brand">{item.testimonial_for || 'General'}</Badge>
              <Badge tone={statusTone(item.testimonial_status)}>
                {statusLabel(item.testimonial_status)}
              </Badge>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              “{item.testimonial_description || 'No description'}”
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-3">
              <span className="text-sm font-bold text-brand-900">
                {item.testimonial_client_name || 'Anonymous'}
              </span>
              {item.testimonial_rating !== undefined && item.testimonial_rating !== '' ? (
                <span className="text-xs font-bold text-gold-700">
                  Rating: {String(item.testimonial_rating)}
                </span>
              ) : null}
            </div>
            <div className="mt-3">
              <RowActions
                id={id}
                status={item.testimonial_status}
                busyId={actions.busyId}
                statusResetKey={actions.statusResetKey}
                onEdit={() => actions.onEdit(item as never)}
                onToggleStatus={() => actions.onToggleStatus(item as never)}
                onDelete={() => actions.onDelete(item as never)}
              />
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function FaqList({
  items,
  actions,
}: {
  items: CrmFaqGroup[]
  actions: CardActions
}) {
  return (
    <div className="space-y-4">
      {items.map((group, index) => {
        const id = itemId(group, index)
        const subs = Array.isArray(group.subs) ? group.subs : []
        return (
          <Card key={id} className="p-5 transition duration-300 hover:shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-stone-900">
                {group.faq_for || `Group ${index + 1}`}
              </h2>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Badge tone={statusTone(group.faq_status)}>
                  {statusLabel(group.faq_status)}
                </Badge>
                <RowActions
                  id={id}
                  status={group.faq_status}
                  busyId={actions.busyId}
                  statusResetKey={actions.statusResetKey}
                  onEdit={() => actions.onEdit(group as never)}
                  onToggleStatus={() => actions.onToggleStatus(group as never)}
                  onDelete={() => actions.onDelete(group as never)}
                />
              </div>
            </div>
            {subs.length === 0 ? (
              <p className="mt-3 text-xs text-stone-500">No questions in this group.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {subs.map((sub, subIndex) => (
                  <div
                    key={sub.id ?? subIndex}
                    className="rounded-xl border border-black/[0.06] bg-[#faf9f7] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-brand-900">
                        {sub.faq_heading || sub.faq_que || `Question ${subIndex + 1}`}
                      </p>
                      <Badge tone={statusTone(sub.faq_status)}>
                        {statusLabel(sub.faq_status)}
                      </Badge>
                    </div>
                    {sub.faq_heading && sub.faq_que ? (
                      <p className="mt-1 text-xs font-semibold text-stone-900">{sub.faq_que}</p>
                    ) : null}
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {sub.faq_ans || 'No answer provided.'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}

function CategoryList({
  items,
  actions,
}: {
  items: CrmCategory[]
  actions: CardActions
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3">
        <div>
          <h2 className="font-display text-base font-semibold text-stone-900">Category List</h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Toggle the switch to activate or deactivate a category.
          </p>
        </div>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600">
          {items.length} {items.length === 1 ? 'category' : 'categories'}
        </span>
      </div>
      <ul className="divide-y divide-black/[0.06]">
        {items.map((item, index) => {
          const id = itemId(item, index)
          const busy = actions.busyId === id
          return (
            <li
              key={id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 transition hover:bg-[#faf9f7]"
            >
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-base font-semibold text-stone-900">
                  {item.category_name || `Category ${index + 1}`}
                </h3>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {item.id !== undefined ? `ID ${String(item.id)}` : ''}
                  {busy ? ' · Updating...' : ''}
                </p>
              </div>
              <Badge tone={statusTone(item.category_status)}>
                {statusLabel(item.category_status)}
              </Badge>
              <div className="w-full sm:w-auto sm:min-w-[15rem]">
                <RowActions
                  id={id}
                  status={item.category_status}
                  busyId={actions.busyId}
                  statusResetKey={actions.statusResetKey}
                  onEdit={() => actions.onEdit(item as never)}
                  onToggleStatus={() => actions.onToggleStatus(item as never)}
                  onDelete={() => actions.onDelete(item as never)}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

export function WebsiteContentPage({ kind }: WebsiteContentPageProps) {
  const superAdmin = isCrmSuperAdmin(getCrmSession())
  const navigate = useNavigate()
  const meta = CONTENT_META[kind]

  const [busyId, setBusyId] = useState<string | null>(null)
  const [statusResetKey, setStatusResetKey] = useState(0)
  const [modalItem, setModalItem] = useState<unknown | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<unknown | null>(null)

  const { data, error, reload } = useLoader<{
    items: unknown[]
    imageUrls: CrmImageUrlEntry[]
  }>(
    () => fetchCrmContent(kind) as Promise<{ items: unknown[]; imageUrls: CrmImageUrlEntry[] }>,
    kind,
  )

  const items = data?.items ?? []
  const imageUrls = data?.imageUrls ?? []

  function showNotice(tone: 'ok' | 'err', text: string) {
    if (tone === 'err') toast.error(text)
    else toast.success(text)
  }

  function openCreate() {
    if (kind === 'blog') {
      navigate(ROUTES.crmWebsiteBlogNew)
      return
    }
    if (kind === 'faq') {
      navigate(ROUTES.crmWebsiteFaqNew)
      return
    }
    setModalItem(null)
    setModalOpen(true)
  }

  function openEdit(item: unknown) {
    const raw = item as { id?: string | number }
    if (kind === 'blog') {
      if (raw.id !== undefined) {
        navigate(buildRoutePath(ROUTES.crmWebsiteBlogEdit, { id: String(raw.id) }))
      }
      return
    }
    if (kind === 'faq') {
      if (raw.id !== undefined) {
        navigate(buildRoutePath(ROUTES.crmWebsiteFaqEdit, { id: String(raw.id) }))
      }
      return
    }
    setModalItem(item)
    setModalOpen(true)
  }

  async function toggleStatus(item: unknown) {
    const raw = item as { id?: string | number }
    if (raw.id === undefined) return
    const id = String(raw.id)
    const currentRaw =
      kind === 'blog'
        ? (item as CrmBlog).blog_status
        : kind === 'client'
          ? (item as CrmClient).clients_status
          : kind === 'gallery'
            ? (item as CrmGalleryItem).gallery_status
            : kind === 'testimonial'
              ? (item as CrmTestimonial).testimonial_status
              : kind === 'faq'
                ? (item as CrmFaqGroup).faq_status
                : (item as CrmCategory).category_status
    const next = normalizeContentStatus(currentRaw) === 'Active' ? 'Inactive' : 'Active'
    setBusyId(id)
    try {
      if (kind === 'blog') await updateBlogStatus(id, next)
      else if (kind === 'client') await updateClientStatus(id, next)
      else if (kind === 'gallery') await updateGalleryStatus(id, next)
      else if (kind === 'testimonial') await updateTestimonialStatus(id, next)
      else if (kind === 'faq') await updateFaqStatus(id, next)
      else await updateCategoryStatus(id, next)
      showNotice('ok', `Status changed to ${next}.`)
      reload()
    } catch (err) {
      setStatusResetKey((value) => value + 1)
      showNotice(
        'err',
        err instanceof ApiError ? err.message : 'Could not update the status. Please try again.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    const raw = deleteTarget as { id?: string | number }
    if (raw.id === undefined) {
      setDeleteTarget(null)
      return
    }
    const id = String(raw.id)
    setBusyId(id)
    try {
      let result: unknown
      if (kind === 'blog') result = await deleteBlog(id)
      else if (kind === 'client') result = await deleteClient(id)
      else if (kind === 'gallery') result = await deleteGallery(id)
      else if (kind === 'testimonial') result = await deleteTestimonial(id)
      else if (kind === 'faq') result = await deleteFaq(id)
      else result = await deleteCategory(id)
      const serverMessage =
        result && typeof result === 'object' && 'message' in result
          ? String((result as { message?: unknown }).message ?? '').trim()
          : ''
      showNotice('ok', serverMessage || `${meta.title} item deleted.`)
      setDeleteTarget(null)
      reload()
    } catch (err) {
      showNotice(
        'err',
        err instanceof ApiError ? err.message : `Could not delete this ${meta.title.toLowerCase()}.`,
      )
      setDeleteTarget(null)
    } finally {
      setBusyId(null)
    }
  }

  if (!superAdmin) {
    return (
      <div>
        <CrmPageHeader title={meta.title} description={meta.description} />
        <Card className="p-6 text-sm text-stone-600 shadow-soft">
          Only a super admin can view website content.
        </Card>
      </div>
    )
  }

  const actions: CardActions = {
    onEdit: openEdit,
    onToggleStatus: (item) => void toggleStatus(item),
    onDelete: (item) => setDeleteTarget(item),
    busyId,
    statusResetKey,
  }

  function renderSaved(message: string) {
    showNotice('ok', message)
    setModalOpen(false)
    setModalItem(null)
    reload()
  }

  return (
    <div>
      <CrmPageHeader
        title={meta.title}
        description={meta.description}
        actions={
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:[&>*]:grow">
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="size-3.5" /> Refresh
            </Button>
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-3.5" /> Create New
            </Button>
          </div>
        }
      />

      {error ? (
        <PageError
          message={`Could not load ${meta.title.toLowerCase()} content. Please try again.`}
          onRetry={reload}
        />
      ) : data === null ? (
        <CrmCardsSkeleton
          variant="content"
          count={6}
          label={`Loading ${meta.title.toLowerCase()}...`}
        />
      ) : items.length === 0 ? (
        <EmptyState
          message={`No ${meta.title.toLowerCase()} content found.`}
          onCreate={openCreate}
        />
      ) : kind === 'blog' ? (
        <BlogList items={items as CrmBlog[]} imageUrls={imageUrls} actions={actions} />
      ) : kind === 'client' ? (
        <ClientList items={items as CrmClient[]} imageUrls={imageUrls} actions={actions} />
      ) : kind === 'gallery' ? (
        <GalleryList items={items as CrmGalleryItem[]} imageUrls={imageUrls} actions={actions} />
      ) : kind === 'testimonial' ? (
        <TestimonialList items={items as CrmTestimonial[]} actions={actions} />
      ) : kind === 'faq' ? (
        <FaqList items={items as CrmFaqGroup[]} actions={actions} />
      ) : (
        <CategoryList items={items as CrmCategory[]} actions={actions} />
      )}

      {kind === 'category' ? (
        <CategoryModal
          open={modalOpen}
          item={modalItem as CrmCategory | null}
          onClose={() => {
            setModalOpen(false)
            setModalItem(null)
          }}
          onSaved={renderSaved}
        />
      ) : null}
      {kind === 'client' ? (
        <ClientModal
          open={modalOpen}
          item={modalItem as CrmClient | null}
          onClose={() => {
            setModalOpen(false)
            setModalItem(null)
          }}
          onSaved={renderSaved}
        />
      ) : null}
      {kind === 'gallery' ? (
        <GalleryModal
          open={modalOpen}
          item={modalItem as CrmGalleryItem | null}
          onClose={() => {
            setModalOpen(false)
            setModalItem(null)
          }}
          onSaved={renderSaved}
        />
      ) : null}
      {kind === 'testimonial' ? (
        <TestimonialModal
          open={modalOpen}
          item={modalItem as CrmTestimonial | null}
          onClose={() => {
            setModalOpen(false)
            setModalItem(null)
          }}
          onSaved={renderSaved}
        />
      ) : null}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Delete ${meta.title} item?`}
        message={
          kind === 'faq'
            ? 'This will delete the FAQ group or deactivate it if deletion is not supported.'
            : 'This will delete the item, or deactivate it if the server does not support deletion.'
        }
        confirmLabel="Delete"
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
