import { Crown, Gem, Sparkles, Users } from 'lucide-react'
import { ABOUT_PAGE, AGRASEN_HERITAGE } from '@/constants'
import { AboutHeading } from './AboutHeading'

const CHAPTER_ICONS = {
  birth: Crown,
  swayamvara: Gem,
  tapasya: Sparkles,
  gotras: Users,
} as const

export function AboutChaptersSection() {
  return (
    <section className="border-y border-gold-500/15 bg-cream-100/65 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AboutHeading
          align="center"
          eyebrow={ABOUT_PAGE.chaptersHeading.eyebrow}
          title={ABOUT_PAGE.chaptersHeading.title}
          description={ABOUT_PAGE.chaptersHeading.description}
        />

        <div className="mt-9 grid gap-4 md:grid-cols-2 lg:gap-5">
          {AGRASEN_HERITAGE.chapters.map((chapter, index) => {
            const Icon = CHAPTER_ICONS[chapter.id as keyof typeof CHAPTER_ICONS] ?? Sparkles

            return (
              <article
                key={chapter.id}
                className="group relative overflow-hidden rounded-2xl border border-gold-500/20 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-gold-400/55 hover:shadow-card sm:p-6"
              >
                <span
                  className="pointer-events-none absolute right-5 top-2 font-display text-5xl font-bold text-brand-900/[0.055]"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 text-gold-200 shadow-soft">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold leading-snug text-brand-900 sm:text-xl">
                  {chapter.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{chapter.description}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
