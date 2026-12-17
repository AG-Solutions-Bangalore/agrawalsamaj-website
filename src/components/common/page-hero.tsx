import type { ReactNode } from 'react'
import { ORGANIZATION } from '@/constants'

interface PageHeroProps {
  eyebrow?: string
  title: string
  description?: string
  children?: ReactNode
}

export function PageHero({ eyebrow = ORGANIZATION.name, title, description, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 text-cream-50">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-20 -top-28 size-80 rounded-full border border-gold-400/25" />
        <div className="absolute -right-8 -top-16 size-56 rounded-full border border-gold-400/20" />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-gold-500/10 blur-3xl" />
        <svg viewBox="0 0 400 400" className="absolute -bottom-24 right-6 size-72 text-gold-300/15" fill="none">
          <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="105" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="60" stroke="currentColor" strokeWidth="1.5" />
          {Array.from({ length: 12 }).map((_, index) => (
            <line
              key={index}
              x1="200"
              y1="200"
              x2={200 + 150 * Math.cos((index * Math.PI) / 6)}
              y2={200 + 150 * Math.sin((index * Math.PI) / 6)}
              stroke="currentColor"
              strokeWidth="1"
            />
          ))}
        </svg>
      </div>
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18">
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em] text-gold-300">
          <span className="h-px w-8 bg-gold-400" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-cream-100/80 sm:text-base">{description}</p>
        ) : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </section>
  )
}
