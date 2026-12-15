import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { QuickAction } from '@/constants'
import { actionIconMap } from './icon-map'

interface QuickActionsProps {
  actions: QuickAction[]
}

const cardClass =
  'group flex items-start gap-4 rounded-2xl border border-gold-500/20 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card'

export function QuickActions({ actions }: QuickActionsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {actions.map((action) => {
        const Icon = actionIconMap[action.icon]
        const content = (
          <>
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-900 text-cream-50 shadow-soft ring-1 ring-gold-400/40">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-base font-bold text-brand-900">{action.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">{action.description}</span>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-700 transition group-hover:gap-2">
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
  )
}
