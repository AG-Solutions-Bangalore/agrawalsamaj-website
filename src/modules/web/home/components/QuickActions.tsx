import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { QuickAction } from '@/constants'
import { actionIconMap } from './icon-map'

interface QuickActionsProps {
  actions: QuickAction[]
}

const cardClass =
  'group flex items-start gap-3.5 rounded-2xl border border-gold-500/20 bg-cream-50/95 p-4 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:bg-white hover:shadow-card sm:p-5'

export function QuickActions({ actions }: QuickActionsProps) {
  return (
    <div className="relative">
      <div className="mb-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-gold-500/25" />
        <h2 className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-brand-800 px-6 py-2 font-display text-sm font-semibold tracking-wide text-cream-50 shadow-soft">
          Member Quick Actions
        </h2>
        <span className="h-px flex-1 bg-gold-500/25" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => {
          const Icon = actionIconMap[action.icon]
          const content = (
            <>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-200/80 transition group-hover:bg-brand-800 group-hover:text-cream-50">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-base font-bold text-ink">{action.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-muted">{action.description}</span>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-brand-700 transition group-hover:gap-2">
                  {action.cta} <ArrowRight className="size-3.5" />
                </span>
              </span>
            </>
          )

          if (action.to) {
            return (
              <Link key={action.id} to={action.to} className={cardClass}>
                {content}
              </Link>
            )
          }

          return (
            <a key={action.id} href={action.href} target="_blank" rel="noreferrer" className={cardClass}>
              {content}
            </a>
          )
        })}
      </div>
    </div>
  )
}
