import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ROUTES } from '@/constants'
import { formatDate } from '@/lib/utils'
import type { BlogPost } from '../types'

interface BlogCardProps {
  post: BlogPost
}

export function BlogCard({ post }: BlogCardProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden border-gold-500/20 transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card">
      {post.image ? (
        <div className="aspect-[16/10] w-full overflow-hidden bg-cream-100">
          <img src={post.image} alt={post.title} loading="lazy" className="size-full object-cover" />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <div>
          <Badge tone={post.featured ? 'brand' : 'gold'}>{post.category}</Badge>
        </div>
        <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink">{post.title}</h3>
        <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">{post.summary}</p>
        <div className="mt-4 flex items-center justify-between border-t border-gold-500/15 pt-3 text-xs">
          <span className="text-muted">{formatDate(post.date)}</span>
          <Link
            to={`${ROUTES.blogs}/${post.slug}`}
            className="-my-1.5 inline-flex items-center gap-1 py-1.5 font-bold text-brand-700 hover:text-brand-900"
          >
            Read More <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  )
}
