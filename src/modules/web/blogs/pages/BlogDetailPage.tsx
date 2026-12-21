import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageError, PageHero, PageLoading, useSeoOverrides } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { ROUTES } from '@/constants'
import { formatDate } from '@/lib/utils'
import { useBlogDetail } from '../hooks/useBlogs'

function sanitizeBlogHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2')
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function BlogDetailPage() {
  const { slug = '' } = useParams()
  const { data: post, error, reload } = useBlogDetail(slug)

  useSeoOverrides(
    post
      ? {
          title: post.title,
          description: post.summary || stripHtml(post.content),
          ...(post.image ? { ogImage: post.image } : {}),
        }
      : null,
  )

  if (error && !post) return <PageError message="Could not load article." onRetry={reload} />
  if (post === null) return <PageLoading label="Loading article…" />

  const isHtml = /<[a-z][\s\S]*>/i.test(post.content)

  return (
    <>
      <PageHero eyebrow={post.category} title={post.title} description={post.summary} />

      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to={ROUTES.blogs}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-900"
          >
            <ArrowLeft className="size-4" /> Back to All News &amp; Blogs
          </Link>
          <div className="flex items-center gap-3">
            <Badge tone={post.featured ? 'brand' : 'gold'}>{post.category}</Badge>
            {post.date ? <span className="text-xs text-muted">{formatDate(post.date)}</span> : null}
          </div>
        </div>

        {post.image ? (
          <div className="mb-8 aspect-[16/9] overflow-hidden rounded-2xl border border-gold-500/20 bg-cream-100 shadow-soft">
            <img src={post.image} alt={post.title} className="size-full object-cover" />
          </div>
        ) : null}

        {isHtml ? (
          <div
            className="rounded-2xl border border-gold-500/20 bg-white p-6 text-sm leading-relaxed text-ink-soft shadow-soft sm:p-8 sm:text-base [&_a]:font-semibold [&_a]:text-brand-700 [&_a]:underline [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-brand-900 [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-brand-900 [&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-xl [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(post.content) }}
          />
        ) : (
          <div className="rounded-2xl border border-gold-500/20 bg-white p-6 text-sm leading-relaxed text-ink-soft shadow-soft sm:p-8 sm:text-base">
            {post.content}
          </div>
        )}
      </article>
    </>
  )
}
