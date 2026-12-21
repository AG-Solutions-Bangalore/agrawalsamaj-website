import { API_CONFIG, ROUTES } from '@/constants'
import { apiRequest, ApiError, resolveApiImageUrl } from '@/lib/http-client'
import { clearCrmSession, crmGet, getCrmSession } from './crm.api'
import type {
  CrmBlog,
  CrmBlogFormValues,
  CrmCategoryFormValues,
  CrmClientFormValues,
  CrmContentKind,
  CrmContentList,
  CrmContentOption,
  CrmFaqFormValues,
  CrmFaqGroup,
  CrmGalleryFormValues,
  CrmImageUrlEntry,
  CrmTestimonialFormValues,
} from '../types'

/**
 * Content endpoints mirrored from the vv-studio CRM (`src/services/*Api.js`).
 * Requests ride on the active CRM session token; the base URL is the workspace
 * API base (`VITE_API_BASE_URL` or `API_CONFIG.baseUrl`).
 */
export const CONTENT_ENDPOINTS: Record<CrmContentKind, string> = {
  category: 'category',
  blog: 'blog',
  client: 'client',
  gallery: 'gallery',
  faq: 'faq',
  testimonial: 'testimonial',
}

/** Fallback public asset folders used when a response omits `image_url`. */
const CONTENT_IMAGE_PATHS: Partial<Record<CrmContentKind, string>> = {
  blog: '/assets/images/blog_images/',
  client: '/assets/images/client_images/',
  gallery: '/assets/images/gallerys_images/',
}

type UnknownRecord = Record<string, unknown>

function extractContentList<T>(payload: unknown): CrmContentList<T> {
  const root = (payload ?? {}) as UnknownRecord
  const imageUrls = Array.isArray(root.image_url)
    ? (root.image_url as CrmImageUrlEntry[])
    : []

  const data = root.data
  if (Array.isArray(data)) return { items: data as T[], imageUrls }

  if (data && typeof data === 'object') {
    const nested = data as UnknownRecord
    if (Array.isArray(nested.data)) return { items: nested.data as T[], imageUrls }
  }

  const listKeys = [
    'categories',
    'category',
    'blogs',
    'blog',
    'clients',
    'client',
    'gallery',
    'gallerys',
    'galleries',
    'testimonials',
    'testimonial',
    'faqs',
    'faq',
  ]
  for (const key of listKeys) {
    const candidate = root[key]
    if (Array.isArray(candidate)) return { items: candidate as T[], imageUrls }
  }

  return { items: [], imageUrls }
}

function contentRootBase(): string {
  const envBase = import.meta.env.VITE_API_BASE_URL as string | undefined
  const apiBase = (envBase || API_CONFIG.baseUrl).replace(/\/+$/, '')
  return apiBase.replace(/\/api$/i, '')
}

/** Fetches a website content list from the CRM content endpoint. */
export async function fetchCrmContent<T>(
  kind: CrmContentKind,
): Promise<CrmContentList<T>> {
  const response = await crmGet<unknown>(CONTENT_ENDPOINTS[kind])
  return extractContentList<T>(response)
}

/**
 * Resolves an image filename against the response `image_url` entry first,
 * then falls back to the endpoint's public asset folder.
 */
export function contentImageUrl(
  kind: CrmContentKind,
  imageUrls: CrmImageUrlEntry[],
  imageFor: string,
  filename?: unknown,
): string | undefined {
  if (typeof filename !== 'string') return undefined
  const trimmed = filename.trim()
  if (!trimmed) return undefined

  const resolved = resolveApiImageUrl(imageUrls, imageFor, trimmed)
  if (resolved) return resolved

  if (/^https?:\/\//i.test(trimmed)) return encodeURI(trimmed)

  const subPath = CONTENT_IMAGE_PATHS[kind]
  if (!subPath) return undefined
  return `${contentRootBase()}${subPath}${encodeURIComponent(trimmed)}`
}

// ---------------------------------------------------------------------------
// Authenticated write helpers
// ---------------------------------------------------------------------------

async function contentRequest<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
  const session = getCrmSession()
  if (!session) {
    throw new ApiError('Please log in to continue.', 401, endpoint)
  }
  try {
    return await apiRequest<T>(endpoint, {
      ...init,
      headers: {
        ...init.headers,
        Authorization: `Bearer ${session.token}`,
      },
    })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearCrmSession()
      if (
        typeof window !== 'undefined' &&
        window.location.pathname !== ROUTES.login
      ) {
        window.location.assign(ROUTES.login)
      }
    }
    throw error
  }
}

function jsonRequest<T>(endpoint: string, method: string, body?: unknown): Promise<T> {
  return contentRequest<T>(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

function multipartRequest<T>(endpoint: string, method: string, formData: FormData): Promise<T> {
  return contentRequest<T>(endpoint, { method, body: formData })
}

function isMissingDestroyError(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false
  if (error.status === 401) return false
  const message = error.message.toLowerCase()
  return (
    error.status === 500 ||
    message.includes('destroy') ||
    message.includes('undefined method')
  )
}

function extractItem<T>(payload: unknown): T {
  const root = (payload ?? {}) as UnknownRecord
  let data: unknown = root.data ?? root
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const nested = data as UnknownRecord
    if (nested.data && typeof nested.data === 'object') data = nested.data
  }
  if (Array.isArray(data)) data = data[0] ?? {}
  return (data ?? {}) as T
}

function extractOptions(payload: unknown, listKeys: string[]): UnknownRecord[] {
  const root = (payload ?? {}) as UnknownRecord
  let data: unknown = root.data ?? payload
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const nested = data as UnknownRecord
    if (Array.isArray(nested.data)) data = nested.data
  }
  if (Array.isArray(data)) return data as UnknownRecord[]
  for (const key of listKeys) {
    const candidate = root[key]
    if (Array.isArray(candidate)) return candidate as UnknownRecord[]
  }
  return []
}

function parseStatusValue(status: unknown): string {
  const value = String(status ?? '').trim().toLowerCase()
  if (value === '1' || value === 'active' || value === 'yes') return 'Active'
  if (value === '0' || value === 'inactive' || value === 'no') return 'Inactive'
  return value ? String(status) : 'Active'
}

/**
 * The live Laravel backend rejects direct `PATCH` status routes with a 500,
 * but accepts method-spoofed `POST` (`_method=PATCH`) form requests. Try the
 * spoofed multipart call first, then fall back to direct PATCH form/JSON.
 */
async function patchStatus(
  path: string,
  fields: Record<string, string>,
): Promise<unknown> {
  const spoof = new FormData()
  spoof.append('_method', 'PATCH')
  for (const [key, value] of Object.entries(fields)) spoof.append(key, value)
  try {
    return await multipartRequest(path, 'POST', spoof)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) throw error
    const direct = new FormData()
    for (const [key, value] of Object.entries(fields)) direct.append(key, value)
    try {
      return await multipartRequest(path, 'PATCH', direct)
    } catch {
      return jsonRequest(path, 'PATCH', fields)
    }
  }
}

// ---------------------------------------------------------------------------
// Option lists
// ---------------------------------------------------------------------------

export async function fetchCategoryOptions(): Promise<CrmContentOption[]> {
  const mapRows = (rows: UnknownRecord[]) =>
    rows
      .map((row) => ({
        value: String(row.id ?? '').trim(),
        label: String(row.category_name ?? row.name ?? '').trim(),
      }))
      .filter((option) => option.value && option.label)

  try {
    const response = await crmGet<unknown>('activeCategorys')
    const options = mapRows(extractOptions(response, ['categories', 'category']))
    if (options.length > 0) return options
  } catch {
    // Fall through to the full category list below.
  }

  try {
    const list = await fetchCrmContent<UnknownRecord>('category')
    const activeRows = list.items.filter(
      (row) => parseStatusValue(row.category_status ?? row.status) !== 'Inactive',
    )
    return mapRows(activeRows.length > 0 ? activeRows : list.items)
  } catch {
    return []
  }
}

export async function fetchPageOneOptions(): Promise<CrmContentOption[]> {
  try {
    const response = await crmGet<unknown>('pageOne')
    return extractOptions(response, ['pages', 'page_one'])
      .map((row) => {
        const value = String(row.page_url ?? row.url ?? row.slug ?? '').trim()
        const label = String(row.page_name ?? row.name ?? row.title ?? value).trim()
        return { value, label }
      })
      .filter((option) => option.value)
  } catch {
    return []
  }
}

export async function fetchPageTwoOptions(): Promise<CrmContentOption[]> {
  try {
    const response = await crmGet<unknown>('pageTwo')
    return extractOptions(response, ['pages', 'page_two'])
      .map((row) => {
        const value = String(row.page_two_url ?? row.page_url ?? row.url ?? '').trim()
        const label = String(row.page_two_name ?? row.page_name ?? value).trim()
        return { value, label }
      })
      .filter((option) => option.value)
  } catch {
    return []
  }
}

// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------

function buildBlogFormData(values: CrmBlogFormValues, isUpdate: boolean): FormData {
  const data = new FormData()
  const title = values.blog_title.trim()
  const slug = values.blog_slug.trim()
  const shortDesc = values.blog_short_description.trim()

  data.append('blog_title', title)
  data.append('title', title)
  data.append('blog_meta_title', title)
  data.append('blog_slug', slug)
  data.append('slug', slug)
  data.append('url_slug', slug)
  data.append('blog_short_description', shortDesc)
  data.append('short_description', shortDesc)
  data.append('blog_meta_description', shortDesc)
  data.append('blog_description', values.blog_description)
  data.append('description', values.blog_description)
  data.append('content', values.blog_description)
  if (values.blog_categories_ids) {
    data.append('blog_categories_ids', values.blog_categories_ids)
    data.append('category_id', values.blog_categories_ids)
  }
  data.append('blog_banner_image_alt', values.blog_banner_image_alt.trim())
  data.append('banner_image_alt', values.blog_banner_image_alt.trim())
  data.append('alt_text', values.blog_banner_image_alt.trim())
  data.append('blog_meta_keywords', values.blog_meta_keywords.trim())
  data.append('meta_keywords', values.blog_meta_keywords.trim())
  data.append('blog_status', values.blog_status.trim())
  data.append('status', values.blog_status.trim())
  data.append('blog_index', values.blog_index)
  data.append('index', values.blog_index)
  data.append('blog_front', values.blog_front)
  data.append('front', values.blog_front)
  data.append('blog_featured', values.blog_featured)
  data.append('featured', values.blog_featured)

  if (values.blog_banner_image) {
    data.append('blog_banner_image', values.blog_banner_image)
    data.append('banner_image', values.blog_banner_image)
    data.append('image', values.blog_banner_image)
    data.append('blog_image', values.blog_banner_image)
  }
  if (isUpdate) data.append('_method', 'PUT')
  return data
}

export async function fetchBlogById(id: string): Promise<CrmBlog> {
  try {
    const response = await crmGet<unknown>(`blog/${id}`)
    return extractItem<CrmBlog>(response)
  } catch (error) {
    const list = await fetchCrmContent<CrmBlog>('blog')
    const found = list.items.find((item) => String(item.id) === String(id))
    if (found) return found
    throw error
  }
}

export async function createBlog(values: CrmBlogFormValues): Promise<unknown> {
  const form = buildBlogFormData(values, false)
  return multipartRequest('blog', 'POST', form)
}

export async function updateBlog(id: string, values: CrmBlogFormValues): Promise<unknown> {
  const form = buildBlogFormData(values, true)
  try {
    return await multipartRequest(`blog/${id}`, 'POST', form)
  } catch {
    try {
      return await multipartRequest(`blogs/${id}`, 'POST', form)
    } catch {
      return multipartRequest(`blog/${id}`, 'PUT', form)
    }
  }
}

export async function updateBlogStatus(id: string | number, status: string): Promise<unknown> {
  return patchStatus(`blogs/${id}/status`, { blog_status: status || 'Active' })
}

export async function deleteBlog(id: string | number): Promise<unknown> {
  try {
    return await contentRequest(`blog/${id}`, { method: 'DELETE' })
  } catch (error) {
    if (!isMissingDestroyError(error)) throw error
    try {
      await updateBlogStatus(id, 'Inactive')
    } catch {
      throw error
    }
    return { success: true, message: 'Blog deactivated successfully.' }
  }
}

// ---------------------------------------------------------------------------
// Category
// ---------------------------------------------------------------------------

export async function createCategory(values: CrmCategoryFormValues): Promise<unknown> {
  const form = new FormData()
  form.append('category_name', values.category_name.trim())
  try {
    return await multipartRequest('category', 'POST', form)
  } catch {
    return jsonRequest('category', 'POST', { category_name: values.category_name.trim() })
  }
}

export async function updateCategory(
  id: string | number,
  values: CrmCategoryFormValues,
): Promise<unknown> {
  const form = new FormData()
  form.append('category_name', values.category_name.trim())
  form.append('category_status', values.category_status.trim())
  form.append('_method', 'PUT')
  try {
    return await multipartRequest(`category/${id}`, 'POST', form)
  } catch {
    return jsonRequest(`category/${id}`, 'PUT', {
      category_name: values.category_name.trim(),
      category_status: values.category_status.trim(),
    })
  }
}

export async function updateCategoryStatus(
  id: string | number,
  status: string,
): Promise<unknown> {
  return patchStatus(`categorys/${id}/status`, { category_status: status || 'Active' })
}

export async function deleteCategory(id: string | number): Promise<unknown> {
  try {
    return await contentRequest(`category/${id}`, { method: 'DELETE' })
  } catch (error) {
    if (!isMissingDestroyError(error)) throw error
    try {
      await updateCategoryStatus(id, 'Inactive')
    } catch {
      throw error
    }
    return { success: true, message: 'Category deactivated successfully.' }
  }
}

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

export async function createClient(values: CrmClientFormValues): Promise<unknown> {
  const form = new FormData()
  form.append('clients_name', values.clients_name.trim())
  if (values.clients_image) form.append('clients_image', values.clients_image)
  return multipartRequest('client', 'POST', form)
}

export async function updateClient(
  id: string | number,
  values: CrmClientFormValues,
): Promise<unknown> {
  const form = new FormData()
  form.append('clients_name', values.clients_name.trim())
  if (values.clients_image) form.append('clients_image', values.clients_image)
  form.append('clients_status', values.clients_status.trim())
  form.append('_method', 'PUT')
  try {
    return await multipartRequest(`client/${id}`, 'POST', form)
  } catch {
    return multipartRequest(`client/${id}`, 'PUT', form)
  }
}

export async function updateClientStatus(
  id: string | number,
  status: string,
): Promise<unknown> {
  return patchStatus(`clients/${id}/status`, { clients_status: status || 'Active' })
}

export async function deleteClient(id: string | number): Promise<unknown> {
  try {
    return await contentRequest(`client/${id}`, { method: 'DELETE' })
  } catch (error) {
    if (!isMissingDestroyError(error)) throw error
    try {
      await updateClientStatus(id, 'Inactive')
    } catch {
      throw error
    }
    return { success: true, message: 'Client deactivated successfully.' }
  }
}

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------

export async function createGallery(values: CrmGalleryFormValues): Promise<unknown[]> {
  const results: unknown[] = []
  for (const file of values.gallery_images) {
    const form = new FormData()
    form.append('gallery_image', file)
    form.append('image', file)
    form.append('gallery_images', file)
    results.push(await multipartRequest('gallery', 'POST', form))
  }
  return results
}

export async function updateGallery(
  id: string | number,
  values: CrmGalleryFormValues,
): Promise<unknown> {
  const form = new FormData()
  const file = values.gallery_images[0]
  if (file) {
    form.append('gallery_image', file)
    form.append('image', file)
    form.append('gallery_images', file)
  }
  form.append('gallery_status', values.gallery_status.trim())
  form.append('status', values.gallery_status.trim())
  form.append('_method', 'PUT')
  try {
    return await multipartRequest(`gallery/${id}`, 'POST', form)
  } catch {
    try {
      return await multipartRequest(`gallery/${id}`, 'PUT', form)
    } catch {
      return multipartRequest(`gallerys/${id}`, 'POST', form)
    }
  }
}

export async function updateGalleryStatus(
  id: string | number,
  status: string,
): Promise<unknown> {
  return patchStatus(`gallerys/${id}/status`, { gallery_status: status || 'Active' })
}

export async function deleteGallery(id: string | number): Promise<unknown> {
  try {
    return await contentRequest(`gallery/${id}`, { method: 'DELETE' })
  } catch (error) {
    if (!isMissingDestroyError(error)) throw error
    try {
      await updateGalleryStatus(id, 'Inactive')
    } catch {
      throw error
    }
    return { success: true, message: 'Gallery item deactivated successfully.' }
  }
}

// ---------------------------------------------------------------------------
// Testimonial
// ---------------------------------------------------------------------------

function buildTestimonialFormData(values: CrmTestimonialFormValues, isUpdate: boolean): FormData {
  const form = new FormData()
  form.append('testimonial_for', values.testimonial_for.trim())
  form.append('testimonial_client_name', values.testimonial_client_name.trim())
  form.append('testimonial_description', values.testimonial_description.trim())
  form.append('testimonial_rating', values.testimonial_rating.trim())
  if (isUpdate) {
    form.append('testimonial_status', values.testimonial_status.trim())
    form.append('_method', 'PUT')
    const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
    form.append('testimonial_updated_date', nowStr)
    form.append('updated_at', nowStr)
  }
  return form
}

export async function createTestimonial(
  values: CrmTestimonialFormValues,
): Promise<unknown> {
  const form = buildTestimonialFormData(values, false)
  try {
    return await multipartRequest('testimonial', 'POST', form)
  } catch {
    return jsonRequest('testimonial', 'POST', {
      testimonial_for: values.testimonial_for.trim(),
      testimonial_client_name: values.testimonial_client_name.trim(),
      testimonial_description: values.testimonial_description.trim(),
      testimonial_rating: values.testimonial_rating.trim() || '5',
    })
  }
}

export async function updateTestimonial(
  id: string | number,
  values: CrmTestimonialFormValues,
): Promise<unknown> {
  const form = buildTestimonialFormData(values, true)
  try {
    return await multipartRequest(`testimonial/${id}`, 'POST', form)
  } catch {
    const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
    return jsonRequest(`testimonial/${id}`, 'PUT', {
      testimonial_for: values.testimonial_for.trim(),
      testimonial_client_name: values.testimonial_client_name.trim(),
      testimonial_description: values.testimonial_description.trim(),
      testimonial_rating: values.testimonial_rating.trim() || '5',
      testimonial_status: values.testimonial_status.trim() || 'Active',
      testimonial_updated_date: nowStr,
      updated_at: nowStr,
    })
  }
}

export async function updateTestimonialStatus(
  id: string | number,
  status: string,
): Promise<unknown> {
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  return patchStatus(`testimonials/${id}/status`, {
    testimonial_status: status || 'Active',
    testimonial_updated_date: nowStr,
    updated_at: nowStr,
  })
}

export async function deleteTestimonial(id: string | number): Promise<unknown> {
  try {
    return await contentRequest(`testimonial/${id}`, { method: 'DELETE' })
  } catch (error) {
    if (!isMissingDestroyError(error)) throw error
    try {
      await updateTestimonialStatus(id, 'Inactive')
    } catch {
      throw error
    }
    return { success: true, message: 'Testimonial deactivated successfully.' }
  }
}

// ---------------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------------

function faqStatusValue(status: unknown): number {
  const value = String(status ?? '').toLowerCase()
  return value === 'inactive' || value === '0' ? 0 : 1
}

export async function fetchFaqById(id: string): Promise<CrmFaqGroup> {
  const response = await crmGet<unknown>(`faq/${id}`)
  return extractItem<CrmFaqGroup>(response)
}

export async function createFaq(values: CrmFaqFormValues): Promise<unknown> {
  const payload = {
    faq_for: values.faq_for.trim(),
    subs: values.subs.map((sub, index) => ({
      faq_sort: Number(sub.faq_sort ?? index + 1) || index + 1,
      faq_for: (sub.faq_for || values.faq_for).trim(),
      faq_heading: sub.faq_heading.trim(),
      faq_que: sub.faq_que.trim(),
      faq_ans: sub.faq_ans.trim(),
      faq_status: faqStatusValue(sub.faq_status),
    })),
  }
  return jsonRequest('faq', 'POST', payload)
}

export async function updateFaq(id: string | number, values: CrmFaqFormValues): Promise<unknown> {
  const payload = {
    faq_for: values.faq_for.trim(),
    faq_status: values.faq_status.trim() || 'Active',
    subs: values.subs.map((sub, index) => {
      const item: Record<string, unknown> = {
        faq_sort: Number(sub.faq_sort ?? index + 1) || index + 1,
        faq_for: (sub.faq_for || values.faq_for).trim(),
        faq_heading: sub.faq_heading.trim(),
        faq_que: sub.faq_que.trim(),
        faq_ans: sub.faq_ans.trim(),
        faq_status: faqStatusValue(sub.faq_status),
      }
      if (sub.id) item.id = Number(sub.id) || sub.id
      return item
    }),
  }
  try {
    return await jsonRequest(`faq/${id}`, 'PUT', payload)
  } catch {
    return jsonRequest(`faq/${id}`, 'POST', { ...payload, _method: 'PUT' })
  }
}

export async function updateFaqStatus(id: string | number, status: string): Promise<unknown> {
  return patchStatus(`faqs/${id}/status`, { faq_status: status || 'Active' })
}

export async function deleteFaqSub(id: string | number): Promise<unknown> {
  return contentRequest(`faq-sub/${id}`, { method: 'DELETE' })
}

export async function deleteFaq(id: string | number): Promise<unknown> {
  try {
    return await contentRequest(`faq/${id}`, { method: 'DELETE' })
  } catch (error) {
    if (!isMissingDestroyError(error)) throw error
    try {
      await updateFaqStatus(id, 'Inactive')
      return { success: true, message: 'FAQ group deactivated successfully.' }
    } catch {
      throw error
    }
  }
}

/** Normalizes any backend status value into `Active` / `Inactive`. */
export function normalizeContentStatus(status: unknown): 'Active' | 'Inactive' {
  return parseStatusValue(status) === 'Inactive' ? 'Inactive' : 'Active'
}
