import { apiGet, resolveApiImageUrl, type ApiItemResponse, type ApiListResponse, type ImageUrlEntry } from '@/lib/http-client'
import { clone } from '@/lib/local-store'
import type { BlogPost, BlogsPageData } from '../types'

/** Blog endpoints — restricted to Home and Blog module usage only. */
const BLOGS_ENDPOINTS = {
  blogs: 'getBlogs',
  frontBlogs: 'getFrontBlogs',
  featuredBlogs: 'getFeaturedBlogs',
  blogBySlug: (id: string | number) => `getBlogsBySlug/${encodeURIComponent(String(id))}`,
} as const

interface ApiBlogRecord {
  id: number
  title?: string
  blog_title?: string
  slug?: string
  blog_slug?: string
  short_description?: string
  blog_short_description?: string
  short_des?: string
  blog_short_des?: string
  description?: string
  blog_description?: string
  des?: string
  blog_des?: string
  content?: string
  blog_content?: string
  image?: string | null
  blog_image?: string | null
  category?: string
  blog_category?: string
  is_featured?: boolean | number | string
  featured?: boolean | number | string
  created_at?: string | null
  date?: string | null
  blog_date?: string | null
  publish_date?: string | null
  published_at?: string | null
}

function mapApiBlog(record: ApiBlogRecord, imageUrls?: ImageUrlEntry[], forceFeatured = false): BlogPost {
  const title = (record.title ?? record.blog_title ?? 'Community Update').trim()
  const slug = (record.slug ?? record.blog_slug ?? String(record.id)).trim()
  const featured =
    forceFeatured ||
    record.is_featured === true ||
    record.featured === true ||
    record.is_featured === 1 ||
    record.featured === 1 ||
    record.is_featured === '1' ||
    record.featured === '1' ||
    record.is_featured === 'y' ||
    record.featured === 'y'

  const shortText =
    record.short_description ??
    record.blog_short_description ??
    record.short_des ??
    record.blog_short_des ??
    record.description ??
    record.blog_description ??
    record.des ??
    record.blog_des ??
    ''

  return {
    id: `blog-${record.id}`,
    slug,
    title,
    summary: shortText.trim(),
    content: (record.content ?? record.blog_content ?? shortText).trim(),
    category: (record.category ?? record.blog_category ?? (featured ? 'Featured' : 'Newsletter')).trim(),
    featured,
    // No invented date fallbacks for live posts — empty stays empty.
    date: (
      record.date ??
      record.blog_date ??
      record.publish_date ??
      record.published_at ??
      record.created_at ??
      ''
    )
      .slice(0, 10)
      .trim(),
    image: resolveApiImageUrl(imageUrls, 'Blog', record.image ?? record.blog_image),
  }
}

export function getBlogsSnapshot(): BlogsPageData {
  // Blogs are API-only — empty until `getBlogs` / `getFrontBlogs` /
  // `getFeaturedBlogs` respond, never filled with static mock announcements.
  return clone({ featured: [], posts: [] })
}

export async function getBlogsData(): Promise<BlogsPageData> {
  if (typeof window === 'undefined') {
    return getBlogsSnapshot()
  }

  const [blogsRes, frontRes, featuredRes] = await Promise.allSettled([
    apiGet<ApiListResponse<ApiBlogRecord>>(BLOGS_ENDPOINTS.blogs),
    apiGet<ApiListResponse<ApiBlogRecord>>(BLOGS_ENDPOINTS.frontBlogs),
    apiGet<ApiListResponse<ApiBlogRecord>>(BLOGS_ENDPOINTS.featuredBlogs),
  ])

  if (
    blogsRes.status === 'rejected' &&
    frontRes.status === 'rejected' &&
    featuredRes.status === 'rejected'
  ) {
    throw new Error('Could not load blogs.')
  }

  const featured =
    featuredRes.status === 'fulfilled'
      ? (featuredRes.value.data ?? []).map((b) => mapApiBlog(b, featuredRes.value.image_url, true))
      : []

  const allPosts = [
    ...featured,
    ...(frontRes.status === 'fulfilled'
      ? (frontRes.value.data ?? []).map((b) => mapApiBlog(b, frontRes.value.image_url))
      : []),
    ...(blogsRes.status === 'fulfilled'
      ? (blogsRes.value.data ?? []).map((b) => mapApiBlog(b, blogsRes.value.image_url))
      : []),
  ]

  const deduped: BlogPost[] = []
  const seen = new Set<string>()
  for (const post of allPosts) {
    if (seen.has(post.slug)) continue
    seen.add(post.slug)
    deduped.push(post)
  }

  return clone({
    featured: featured.length > 0 ? featured : deduped.filter((p) => p.featured),
    posts: deduped,
  })
}

export async function getBlogBySlugData(slug: string): Promise<BlogPost | null> {
  if (typeof window === 'undefined') {
    return null
  }

  const response = await apiGet<ApiItemResponse<ApiBlogRecord>>(BLOGS_ENDPOINTS.blogBySlug(slug))
  if (!response.data) {
    throw new Error('Article not found.')
  }
  return mapApiBlog(response.data, response.image_url)
}
