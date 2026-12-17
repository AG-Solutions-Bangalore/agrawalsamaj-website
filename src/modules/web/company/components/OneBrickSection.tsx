import { BrickWall, Coins, Scale } from 'lucide-react'
import { AGRASEN_HERITAGE } from '@/constants'
import { AboutHeading } from './AboutHeading'

const PILLAR_ICONS = [BrickWall, Coins] as const

export function OneBrickSection() {
  const { philosophy } = AGRASEN_HERITAGE

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 py-12 text-cream-50 sm:py-16">
      <div
        className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border border-gold-400/20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-16 size-80 rounded-full bg-gold-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-1/3 top-1/2 size-56 -translate-y-1/2 rounded-full border border-gold-300/10"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
        <AboutHeading
          light
          eyebrow={philosophy.eyebrow}
          title={philosophy.title}
          description={philosophy.description}
        />

        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {philosophy.pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index] ?? BrickWall

              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-gold-300/25 bg-white/[0.06] p-5 backdrop-blur-sm"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-gold-400/15 text-gold-200 ring-1 ring-gold-300/35">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-gold-200">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream-100/80">{pillar.description}</p>
                </div>
              )
            })}
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-gold-300/20 bg-brand-950/40 px-4 py-3.5 text-xs leading-relaxed text-cream-100/85">
            <Scale className="mt-0.5 size-4 shrink-0 text-gold-300" aria-hidden="true" />
            <p>{philosophy.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
