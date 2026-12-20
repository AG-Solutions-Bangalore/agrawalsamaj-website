import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Loader2, Save, Sparkles } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, Card, Field, Input, Select, Textarea } from '@/components/ui'
import { Switch } from '@/components/ui/liquid-glass/controls/Switch'
import { ROUTES } from '@/constants'
import { ApiError } from '@/lib/http-client'
import { useLoader } from '@/lib/use-loader'
import {
  contentImageUrl,
  createBlog,
  fetchBlogById,
  fetchCategoryOptions,
  updateBlog,
} from '../api/content.api'
import { getCrmSession, isCrmSuperAdmin } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { RichTextEditor } from '../components/RichTextEditor'
import { CrmFormSkeleton } from '../components/skeletons'
import type { CrmBlog, CrmBlogFormValues } from '../types'

type BlogTab = 'general' | 'media' | 'seo'

const EMPTY_FORM: CrmBlogFormValues = {
  blog_title: '',
  blog_slug: '',
  blog_short_description: '',
  blog_description: '',
  blog_categories_ids: '',
  blog_banner_image: null,
  blog_banner_image_alt: '',
  blog_meta_keywords: '',
  blog_status: 'Active',
  blog_index: '1',
  blog_front: '0',
  blog_featured: '0',
}

const TABS: Array<{ id: BlogTab; label: string }> = [
  { id: 'general', label: '1. General & Content' },
  { id: 'media', label: '2. Banner Image' },
  { id: 'seo', label: '3. SEO & Publishing' },
]

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function isTruthyFlag(value: unknown): boolean {
  return (
    value === true ||
    String(value) === '1' ||
    String(value) === 'Active' ||
    String(value).toLowerCase() === 'yes'
  )
}

function blogToForm(blog: CrmBlog): CrmBlogFormValues {
  const raw = blog as Record<string, unknown>
  const title = String(raw.blog_title ?? raw.title ?? '')
  return {
    blog_title: title,
    blog_slug: String(raw.blog_slug ?? raw.slug ?? slugify(title)),
    blog_short_description: String(
      raw.blog_short_description ?? raw.short_description ?? raw.blog_meta_description ?? '',
    ),
    blog_description: String(raw.blog_description ?? raw.description ?? ''),
    blog_categories_ids: String(raw.blog_categories_ids ?? raw.category_id ?? ''),
    blog_banner_image: null,
    blog_banner_image_alt: String(raw.blog_banner_image_alt ?? raw.alt_text ?? ''),
    blog_meta_keywords: String(raw.blog_meta_keywords ?? raw.meta_keywords ?? ''),
    blog_status: String(raw.blog_status ?? raw.status ?? 'Active'),
    blog_index: isTruthyFlag(raw.blog_index ?? raw.index) ? '1' : '0',
    blog_front: isTruthyFlag(raw.blog_front ?? raw.front) ? '1' : '0',
    blog_featured: isTruthyFlag(raw.blog_featured ?? raw.featured) ? '1' : '0',
  }
}

/** Website group (including blog forms) is restricted to super admins (type 3). */
export function BlogFormPage() {
  if (!isCrmSuperAdmin(getCrmSession())) {
    return (
      <div>
        <CrmPageHeader title="Blog" description="Manage website blog posts." />
        <Card className="p-6 text-sm text-stone-600 shadow-soft">
          Only a super admin can manage website content.
        </Card>
      </div>
    )
  }
  return <BlogFormContent />
}

function BlogFormContent() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState<CrmBlogFormValues>(EMPTY_FORM)
  const [existingImage, setExistingImage] = useState<string | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<BlogTab>('general')
  const [manualSlug, setManualSlug] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEditing)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { data: categoriesData } = useLoader(() => fetchCategoryOptions(), 'content-categories')

  const categories = useMemo(() => {
    const list = categoriesData ?? []
    const current = form.blog_categories_ids
    if (current && !list.some((option) => option.value === current)) {
      return [...list, { value: current, label: `Category #${current}` }]
    }
    return list
  }, [categoriesData, form.blog_categories_ids])

  useEffect(() => {
    if (!isEditing || !id) return
    let active = true
    setFetching(true)
    setFetchError(null)
    fetchBlogById(id)
      .then((blog) => {
        if (!active) return
        setForm(blogToForm(blog))
        setManualSlug(true)
        const rawImage = blog.blog_banner_image ?? (blog as Record<string, unknown>).banner_image
        if (typeof rawImage === 'string' && rawImage.trim()) {
          setExistingImage(contentImageUrl('blog', [], 'Blog', rawImage) ?? null)
        }
      })
      .catch(() => {
        if (active) setFetchError('Could not load this blog post. Please try again.')
      })
      .finally(() => {
        if (active) setFetching(false)
      })
    return () => {
      active = false
    }
  }, [id, isEditing])

  useEffect(() => {
    return () => {
      if (previewImage?.startsWith('blob:')) URL.revokeObjectURL(previewImage)
    }
  }, [previewImage])

  function updateField<K extends keyof CrmBlogFormValues>(
    key: K,
    value: CrmBlogFormValues[K],
  ) {
    setForm((previous) => {
      const next = { ...previous, [key]: value }
      if (key === 'blog_title' && !isEditing && !manualSlug) {
        next.blog_slug = slugify(String(value ?? ''))
      }
      return next
    })
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
    setSubmitError(null)
  }

  function handleBannerChange(file: File | null) {
    updateField('blog_banner_image', file)
    setPreviewImage(file ? URL.createObjectURL(file) : existingImage)
  }

  function validate(): boolean {
    const generalErrors: Record<string, string> = {}
    if (!form.blog_title.trim()) generalErrors.blog_title = 'Article Title is required.'
    if (!form.blog_slug.trim()) generalErrors.blog_slug = 'URL Slug is required.'
    const plainDescription = form.blog_description.replace(/<[^>]*>/g, '').trim()
    if (!plainDescription) {
      generalErrors.blog_description = 'Full Article Body / Description is required.'
    }

    const mediaErrors: Record<string, string> = {}
    if (!isEditing) {
      const file = form.blog_banner_image
      if (!file) {
        mediaErrors.blog_banner_image = 'Banner image is required.'
      } else if (!/\.webp$/i.test(file.name) && file.type !== 'image/webp') {
        mediaErrors.blog_banner_image = 'Banner image must be a .webp file.'
      }
    }
    if (!form.blog_banner_image_alt.trim()) {
      mediaErrors.blog_banner_image_alt = 'Banner Image Alt Text is required.'
    }

    const next = { ...generalErrors, ...mediaErrors }
    setErrors(next)
    if (Object.keys(next).length > 0) {
      setActiveTab(Object.keys(generalErrors).length > 0 ? 'general' : 'media')
      return false
    }
    return true
  }

  async function handleSubmit() {
    if (!validate()) return
    setLoading(true)
    setSubmitError(null)
    try {
      if (isEditing && id) {
        await updateBlog(id, form)
      } else {
        await createBlog(form)
      }
      navigate(ROUTES.crmWebsiteBlog)
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Could not save the blog article. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return <CrmFormSkeleton withHeader withActions label="Loading article details..." />
  }

  if (fetchError) {
    return (
      <PageError
        message={fetchError}
        onRetry={() => {
          setFetchError(null)
          if (id) {
            setFetching(true)
            fetchBlogById(id)
              .then((blog) => {
                setForm(blogToForm(blog))
                setManualSlug(true)
              })
              .catch(() => setFetchError('Could not load this blog post. Please try again.'))
              .finally(() => setFetching(false))
          }
        }}
      />
    )
  }

  const shownPreview = previewImage ?? existingImage

  return (
    <div>
      <CrmPageHeader
        title={isEditing ? 'Edit Blog Article' : 'New Blog Article'}
        description={
          isEditing
            ? 'Modify content, replace the banner image and optimise SEO tags.'
            : 'Draft a new blog post with rich text formatting and metadata.'
        }
        backTo={ROUTES.crmWebsiteBlog}
        backLabel="Back to Blog"
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.crmWebsiteBlog)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSubmit} disabled={loading}>
              {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              {loading ? 'Saving...' : isEditing ? 'Update Article' : 'Publish Article'}
            </Button>
          </div>
        }
      />

      {submitError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {submitError}
        </p>
      ) : null}

      <Card className="p-5 shadow-card sm:p-6">
        <div className="-mx-1 flex gap-2 overflow-x-auto border-b border-black/[0.06] px-1 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition ${activeTab === tab.id
                  ? 'bg-brand-800 text-cream-50 shadow-soft'
                  : 'border border-brand-900/15 bg-white text-stone-600 hover:bg-brand-50'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'general' ? (
          <div className="mt-5 grid gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Article Title" required error={errors.blog_title}>
                <Input
                  id="blog_title"
                  value={form.blog_title}
                  onChange={(event) => updateField('blog_title', event.target.value)}
                  placeholder="Enter article title"
                />
              </Field>
              <Field label="URL Slug" required error={errors.blog_slug}>
                <div className="flex min-w-0 items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <Input
                      id="blog_slug"
                      value={form.blog_slug}
                      onChange={(event) => {
                        setManualSlug(true)
                        updateField('blog_slug', event.target.value)
                      }}
                      placeholder="url-slug"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-12 shrink-0 px-4"
                    onClick={() => {
                      setManualSlug(true)
                      updateField('blog_slug', slugify(form.blog_title))
                    }}
                  >
                    <Sparkles className="size-3.5" /> Generate
                  </Button>
                </div>
              </Field>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Category">
                <Select
                  id="blog_categories_ids"
                  value={form.blog_categories_ids}
                  onChange={(event) => updateField('blog_categories_ids', event.target.value)}
                >
                  <option value="">
                    {categories.length === 0 && categoriesData !== null
                      ? 'No category'
                      : 'Select category'}
                  </option>
                  {categories.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
                {categories.length === 0 && categoriesData !== null ? (
                  <p className="mt-1.5 rounded-lg bg-stone-100 px-3 py-2 text-xs font-medium text-stone-600">
                    No category available yet.{' '}
                    <Link
                      to={ROUTES.crmWebsiteCategories}
                      className="font-semibold text-brand-700 underline underline-offset-2"
                    >
                      Add a category
                    </Link>{' '}
                    first, then come back to assign it.
                  </p>
                ) : null}
              </Field>
              <Field label="Short Description">
                <Textarea
                  id="blog_short_description"
                  value={form.blog_short_description}
                  onChange={(event) => updateField('blog_short_description', event.target.value)}
                  placeholder="Brief summary shown on cards and meta description"
                  rows={3}
                />
              </Field>
            </div>

            <Field label="Full Article Body / Description" required error={errors.blog_description}>
              <RichTextEditor
                value={form.blog_description}
                onChange={(value) => updateField('blog_description', value)}
                placeholder="Write the full article content..."
                height={280}
              />
            </Field>
          </div>
        ) : null}

        {activeTab === 'media' ? (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <Field label="Banner Image" required={!isEditing} error={errors.blog_banner_image}>
                <Input
                  id="blog_banner_image"
                  type="file"
                  accept="image/webp,.webp"
                  onChange={(event) => handleBannerChange(event.target.files?.[0] ?? null)}
                />
              </Field>
              <p className="mt-2 text-xs text-stone-500">
                {form.blog_banner_image
                  ? `Selected: ${form.blog_banner_image.name}`
                  : isEditing
                    ? 'Leave empty to keep the current banner image. Upload a .webp file to replace it.'
                    : 'Upload a .webp banner image for the article.'}
              </p>
            </div>
            <div className="overflow-hidden rounded-xl border border-black/[0.06] bg-[#faf9f7]">
              {shownPreview ? (
                <img
                  src={shownPreview}
                  alt="Banner preview"
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="grid aspect-[16/9] place-items-center text-xs font-semibold text-stone-500">
                  No banner selected
                </div>
              )}
            </div>
            <Field
              label="Banner Image Alt Text"
              required
              error={errors.blog_banner_image_alt}
              className="md:col-span-2"
            >
              <Input
                id="blog_banner_image_alt"
                value={form.blog_banner_image_alt}
                onChange={(event) => updateField('blog_banner_image_alt', event.target.value)}
                placeholder="Describe the banner image for accessibility and SEO"
              />
            </Field>
          </div>
        ) : null}

        {activeTab === 'seo' ? (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Field label="Meta Keywords">
              <Textarea
                id="blog_meta_keywords"
                value={form.blog_meta_keywords}
                onChange={(event) => updateField('blog_meta_keywords', event.target.value)}
                placeholder="Comma-separated keywords"
                rows={3}
              />
            </Field>
            <div className="grid content-start gap-5">
              {isEditing ? (
                <Field label="Status">
                  <div className="flex min-h-12 items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#faf9f7] px-4">
                    <Switch
                      checked={form.blog_status === 'Active'}
                      onChange={(checked) =>
                        updateField('blog_status', checked ? 'Active' : 'Inactive')
                      }
                      label=""
                      size="sm"
                      color="#8e1b2e"
                    />
                    <span
                      className={`text-xs font-semibold ${form.blog_status === 'Active' ? 'text-emerald-700' : 'text-stone-500'
                        }`}
                    >
                      {form.blog_status === 'Active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </Field>
              ) : null}
              <Field label="Index" hint="Search engines may index this article when enabled.">
                <Select
                  id="blog_index"
                  value={form.blog_index}
                  onChange={(event) => updateField('blog_index', event.target.value)}
                >
                  <option value="1">Index (1)</option>
                  <option value="0">No Index (0)</option>
                </Select>
              </Field>
            </div>
            <div className="grid gap-4 rounded-2xl border border-black/[0.06] bg-[#faf9f7] p-4 md:col-span-2 sm:grid-cols-2">
              <Switch
                checked={form.blog_front === '1'}
                onChange={(checked) => updateField('blog_front', checked ? '1' : '0')}
                label="Show on Front / Home"
                description="Display this article on the home page."
                size="sm"
                color="#8e1b2e"
              />
              <Switch
                checked={form.blog_featured === '1'}
                onChange={(checked) => updateField('blog_featured', checked ? '1' : '0')}
                label="Featured Article"
                description="Highlight this article in featured sections."
                size="sm"
                color="#8e1b2e"
              />
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  )
}
