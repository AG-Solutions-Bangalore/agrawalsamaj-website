import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageError, PageHero, PageLoading, useSeoOverrides } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { ROUTES } from '@/constants'
import { formatDate } from '@/lib/utils'
import { useBlogDetail } from '../hooks/useBlogs'

export function BlogDetailPage() {
  const { slug = '' } = useParams()
  const { data: post, error, reload } = useBlogDetail(slug)

  useSeoOverrides(
    post
      ? {
          title: post.title,
          description: post.summary || post.content,
          ...(post.image ? { ogImage: post.image } : {}),
        }
      : null,
  )

  if (error && !post) return <PageError message="Could not load article." onRetry={reload} />
  if (post === null) return <PageLoading label="Loading article…" />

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
            <span className="text-xs text-muted">{formatDate(post.date)}</span>
          </div>
        </div>

        {post.image ? (
          <div className="mb-8 aspect-[16/9] overflow-hidden rounded-2xl border border-gold-500/20 bg-cream-100 shadow-soft">
            <img src={post.image} alt={post.title} className="size-full object-cover" />
          </div>
        ) : null}

        <div className="rounded-2xl border border-gold-500/20 bg-white p-6 text-sm leading-relaxed text-ink-soft shadow-soft sm:p-8 sm:text-base">
          {post.content}
        </div>
      </article>
    </>
  )
}
