import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ROUTES } from '@/constants'
import { cn, formatDate } from '@/lib/utils'
import type { HomeBlogItem } from '../types'

interface HomeBlogsSectionProps {
  featuredBlogs: HomeBlogItem[]
  frontBlogs: HomeBlogItem[]
}

function HomeBlogCard({ blog, spotlight = false }: { blog: HomeBlogItem; spotlight?: boolean }) {
  return (
    <Card
      className={cn(
        'flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-card',
        spotlight
          ? 'border-brand-700/30 bg-gradient-to-b from-white to-cream-50 hover:border-brand-700/60'
          : 'border-gold-500/20 bg-white/95 hover:border-gold-400/60',
      )}
    >
      {blog.image ? (
        <div className="aspect-[16/10] w-full overflow-hidden bg-cream-100">
          <img src={blog.image} alt={blog.title} loading="lazy" className="size-full object-cover" />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <div>
          <Badge tone={blog.featured || spotlight ? 'brand' : 'gold'}>{blog.category}</Badge>
        </div>
        <h3 className="mt-3 font-display text-base font-bold leading-snug text-ink sm:text-lg">{blog.title}</h3>
        {blog.summary ? <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">{blog.summary}</p> : <div className="flex-1" />}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gold-500/15 pt-3 text-xs">
          <span className="text-muted">{formatDate(blog.date)}</span>
          <Link
            to={blog.to}
            className="inline-flex items-center gap-1 font-bold text-brand-700 underline-offset-2 transition hover:text-brand-900 hover:underline"
          >
            Read More <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  )
}

export function HomeBlogsSection({ featuredBlogs, frontBlogs }: HomeBlogsSectionProps) {
  const hasAnyBlogs = featuredBlogs.length > 0 || frontBlogs.length > 0

  return (
    <section>
      <SectionHeading
        title="Featured & Front Blogs"
        eyebrow="Community Journal"
        icon={<BookOpen className="size-4" />}
        action={
          <ViewAllLink to={ROUTES.blogs} compact>
            View All Blogs
          </ViewAllLink>
        }
      />

      {!hasAnyBlogs ? (
        <Card className="border-gold-500/20 bg-white/95 p-6 text-center shadow-soft sm:p-8">
          <p className="text-sm text-muted">
            Featured and front blog articles from Agrawal Samaj Karnataka will appear here automatically once published.
          </p>
          <div className="mt-4">
            <Link
              to={ROUTES.blogs}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 underline-offset-2 hover:text-brand-900 hover:underline"
            >
              Visit Blog Section <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {featuredBlogs.length > 0 && (
            <div>
              <h3 className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-800">
                <Sparkles className="size-3.5 text-gold-500" /> Featured Blogs
              </h3>
              <div
                className={cn(
                  'grid gap-4',
                  featuredBlogs.length === 1 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3',
                )}
              >
                {featuredBlogs.slice(0, 3).map((blog) => (
                  <HomeBlogCard key={blog.id} blog={blog} spotlight />
                ))}
              </div>
            </div>
          )}

          {frontBlogs.length > 0 && (
            <div>
              {featuredBlogs.length > 0 && (
                <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-brand-800">
                  Front Blogs
                </h3>
              )}
              <div className="grid gap-4 md:grid-cols-3">
                {frontBlogs.slice(0, 6).map((blog) => (
                  <HomeBlogCard key={blog.id} blog={blog} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
