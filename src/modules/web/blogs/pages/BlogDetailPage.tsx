import { ArrowLeft, ArrowRight, BookOpen, CalendarDays } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageError, PageLoading, useSeoOverrides } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { ORGANIZATION, ROUTES } from '@/constants'
import { formatDate } from '@/lib/utils'
import { useBlogDetail, useBlogs } from '../hooks/useBlogs'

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
  const { data: blogsData } = useBlogs()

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
  const relatedPosts = (blogsData?.posts ?? []).filter((item) => item.slug !== post.slug).slice(0, 4)

  return (
    <article className="ask-page-bg py-8 sm:py-10">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <Link
          to={ROUTES.blogs}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition-colors hover:text-brand-900"
        >
          <ArrowLeft className="size-4" /> Back to All News &amp; Blogs
        </Link>

        <header className="w-full">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={post.featured ? 'brand' : 'gold'}>{post.category}</Badge>
            {post.date ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted sm:text-[13px]">
                <CalendarDays className="size-3.5" /> {formatDate(post.date)}
              </span>
            ) : null}
          </div>
          <h1 className="mt-3 w-full max-w-none font-display text-3xl font-bold leading-tight text-brand-900 sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>
          {post.summary ? (
            <p className="mt-4 w-full max-w-none text-base leading-relaxed text-muted sm:text-lg">
              {post.summary}
            </p>
          ) : null}
        </header>

        {post.image ? (
          <div className="relative mt-6 aspect-[16/8] w-full overflow-hidden rounded-2xl border border-gold-500/20 bg-cream-100 shadow-soft sm:rounded-3xl">
            <img src={post.image} alt={post.title} className="size-full object-cover" />
          </div>
        ) : null}

        <div className="mt-8 grid w-full max-w-none items-start gap-8 pb-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
          {isHtml ? (
            <div
              className="w-full max-w-none rounded-2xl border border-gold-500/20 bg-white p-6 text-sm leading-relaxed text-ink-soft shadow-soft sm:p-8 sm:text-base [&_a]:font-semibold [&_a]:text-brand-700 [&_a]:underline [&_blockquote]:my-4  [&_blockquote]:border-gold-400 [&_blockquote]:bg-cream-50 [&_blockquote]:px-4 [&_blockquote]:py-3 [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:font-display [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-brand-900 [&_h1:first-child]:mt-0 [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-brand-900 [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-brand-900 [&_img]:my-4 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-xl [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-brand-900 [&_table]:my-4 [&_table]:w-full [&_td]:border [&_td]:border-gold-500/20 [&_td]:p-2 [&_th]:border [&_th]:border-gold-500/20 [&_th]:bg-cream-50 [&_th]:p-2 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(post.content) }}
            />
          ) : (
            <div className="w-full max-w-none rounded-2xl border border-gold-500/20 bg-white p-6 text-sm leading-relaxed text-ink-soft shadow-soft sm:p-8 sm:text-base">
              {post.content}
            </div>
          )}

          <aside className="w-full min-w-0 space-y-5 lg:sticky lg:top-24">
            {relatedPosts.length > 0 ? (
              <div className="rounded-2xl border border-gold-500/20 bg-white p-5 shadow-soft">
                <h2 className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-700">
                  <BookOpen className="size-3.5" /> More from the Blog
                </h2>
                <ul className="space-y-3">
                  {relatedPosts.map((item) => (
                    <li key={item.id}>
                      <Link to={`${ROUTES.blogs}/${item.slug}`} className="group flex gap-3">
                        {item.image ? (
                          <div className="aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                            <img src={item.image} alt={item.title} loading="lazy" className="size-full object-cover" />
                          </div>
                        ) : null}
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold leading-snug text-ink transition-colors group-hover:text-brand-700">
                            {item.title}
                          </span>
                          {item.date ? (
                            <span className="mt-1 block text-[11px] text-muted">{formatDate(item.date)}</span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="rounded-2xl bg-brand-950 p-5 text-cream-50">
              <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">
                <BookOpen className="size-3.5" /> {ORGANIZATION.shortName}
              </p>
              <h2 className="mb-2 font-display text-xl font-bold leading-snug">Stay connected with the community</h2>
              <p className="mb-4 text-[13px] leading-relaxed text-cream-100/75">
                Explore more stories, circulars and updates from {ORGANIZATION.displayName}.
              </p>
              <Link
                to={ROUTES.blogs}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-gold-400"
              >
                View All News &amp; Blogs <ArrowRight className="size-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </article>
  )
}
