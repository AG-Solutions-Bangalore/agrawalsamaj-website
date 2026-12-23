import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { Card } from '@/components/ui/card'
import { ROUTES } from '@/constants'
import { formatDate } from '@/lib/utils'
import type { HomeBlogItem } from '../types'

interface HomeBlogsSectionProps {
  featuredBlogs: HomeBlogItem[]
  frontBlogs: HomeBlogItem[]
}

function HomeBlogCard({ blog }: { blog: HomeBlogItem }) {
  return (
    <Card className="flex h-full w-full flex-col overflow-hidden border-gold-500/20 bg-white/95 transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card">
      {blog.image ? (
        <div className="aspect-[16/10] w-full overflow-hidden bg-cream-100">
          <img src={blog.image} alt={blog.title} loading="lazy" className="size-full object-cover" />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 min-h-[2.75rem] font-display text-base font-bold leading-snug text-ink sm:min-h-[3.1rem] sm:text-lg">
          {blog.title}
        </h3>
        <p className="mt-2 line-clamp-3 min-h-[3.7rem] flex-1 text-xs leading-relaxed text-muted">
          {blog.summary}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gold-500/15 pt-3 text-xs">
          <span className="text-muted">{formatDate(blog.date)}</span>
          <Link
            to={blog.to}
            className="-my-1.5 inline-flex items-center gap-1 py-1.5 font-bold text-brand-700 underline-offset-2 transition hover:text-brand-900 hover:underline"
          >
            Read More <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  )
}

export function HomeBlogsSection({ featuredBlogs, frontBlogs }: HomeBlogsSectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)

  const seen = new Set<string>()
  const blogs: HomeBlogItem[] = []
  for (const blog of [...featuredBlogs, ...frontBlogs]) {
    if (seen.has(blog.slug)) continue
    seen.add(blog.slug)
    blogs.push(blog)
  }

  if (blogs.length === 0) return null

  const scrollByDirection = (direction: -1 | 1) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const firstCard = scroller.firstElementChild as HTMLElement | null
    const gap = parseFloat(getComputedStyle(scroller).columnGap || '0') || 0
    const step = firstCard ? firstCard.offsetWidth + gap : scroller.clientWidth * 0.8
    scroller.scrollBy({ left: direction * step, behavior: 'smooth' })
  }

  return (
    <section>
      <SectionHeading
        title="Latest News & Community Blogs"
        eyebrow="Community Journal"
        icon={<BookOpen className="size-4" />}
        action={
          <ViewAllLink to={ROUTES.blogs} compact>
            View All Blogs
          </ViewAllLink>
        }
      />

      <div className="group relative">
        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden"
        >
          {blogs.map((blog) => (
            <div
              key={blog.id}
              className="flex w-[82%] shrink-0 snap-start sm:w-[calc((100%_-_1.25rem)/2)] lg:w-[calc((100%_-_2.5rem)/3)]"
            >
              <HomeBlogCard blog={blog} />
            </div>
          ))}
        </div>

        <button
          type="button"
          aria-label="Scroll blogs left"
          onClick={() => scrollByDirection(-1)}
          className="pointer-events-none absolute left-0 top-1/2 z-10 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold-500/30 bg-white/95 text-brand-800 opacity-0 shadow-card backdrop-blur transition duration-200 hover:bg-brand-700 hover:text-cream-50 focus-visible:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 sm:left-0"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Scroll blogs right"
          onClick={() => scrollByDirection(1)}
          className="pointer-events-none absolute right-0 top-1/2 z-10 grid size-10 -translate-y-1/2 translate-x-1/2 place-items-center rounded-full border border-gold-500/30 bg-white/95 text-brand-800 opacity-0 shadow-card backdrop-blur transition duration-200 hover:bg-brand-700 hover:text-cream-50 focus-visible:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
    </section>
  )
}
