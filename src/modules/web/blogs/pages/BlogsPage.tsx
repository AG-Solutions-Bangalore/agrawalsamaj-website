import { Megaphone, Sparkles } from 'lucide-react'
import { PageError, PageHero, PageLoading, SectionHeading } from '@/components/common'
import { BlogCard } from '../components/BlogCard'
import { useBlogs } from '../hooks/useBlogs'

export function BlogsPage() {
  const { data, error, reload } = useBlogs()

  if (error && !data) return <PageError message="Could not load blogs & announcements." onRetry={reload} />
  if (!data) return <PageLoading label="Loading news & blogs…" />

  return (
    <>
      <PageHero
        eyebrow="News, Circulars & Stories"
        title="News & Community Blogs"
        description="Updates, scholarship circulars, family directory announcements, and community stories from Agrawal Samaj Karnataka."
      />

      <div className="ask-page-bg py-10 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          {data.featured.length > 0 && (
            <section>
              <SectionHeading
                title={`Featured Blogs (${data.featured.length})`}
                icon={<Sparkles className="size-4" />}
              />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.featured.map((post) => (
                  <BlogCard key={`featured-${post.id}`} post={post} />
                ))}
              </div>
            </section>
          )}
          <section>
            <SectionHeading
              title={`Latest Articles & Updates (${data.posts.length})`}
              icon={<Megaphone className="size-4" />}
            />
            {data.posts.length === 0 ? (
              <p className="rounded-2xl border border-gold-500/20 bg-white/90 p-6 text-sm text-muted">
                No blog articles have been published yet. New posts added to the portal will appear here automatically.
              </p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.posts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
