import { Camera } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { GalleryItem } from '@/constants'
import { formatDate } from '@/lib/utils'

interface GalleryCardProps {
  item: GalleryItem
}

export function GalleryCard({ item }: GalleryCardProps) {
  return (
    <Card className="group overflow-hidden border-gold-500/20 transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-900">
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-gold-300">
            <Camera className="size-8 opacity-85" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/75 via-transparent to-transparent" />
        <Badge tone="gold" className="absolute left-3 top-3">
          {item.category === 'mahila' ? 'Mahila Mandal' : 'Samaj'}
        </Badge>
      </div>
      <div className="p-4">
        <h3 className="font-display text-base font-bold leading-snug text-ink">{item.title}</h3>
        <p className="mt-1 text-xs text-muted">{formatDate(item.date)}</p>
      </div>
    </Card>
  )
}
