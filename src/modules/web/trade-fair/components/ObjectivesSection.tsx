import { useRef } from 'react'
import { cn } from '@/lib/utils'
import type { TradeFairPageData } from '../types'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import { SectionIntro } from './SectionIntro'
import { TradeFairIcon } from './icon-map'

interface ObjectivesSectionProps {
  content: TradeFairPageData
}

/**
 * Five objectives in chamfered cards: neutral tiles with the middle objective
 * filled in navy so the row has one clear focus.
 */
export function ObjectivesSection({ content }: ObjectivesSectionProps) {
  const { objectives } = content
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLOListElement>(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      const viewport = viewportRef.current
      const track = trackRef.current
      if (!section || !viewport || !track || prefersReducedMotion()) return

      // Short landscape viewports keep the natural vertical grid fallback.
      const mm = gsap.matchMedia()

      mm.add(
        '(min-height: 560px) and (prefers-reduced-motion: no-preference)',
        () => {
          section.dataset.atfPinned = 'true'

          const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)

          const timeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: () => `+=${Math.max(getDistance() * 1.2, window.innerHeight * 0.9)}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })

          timeline.fromTo(
            track,
            { x: 0 },
            { x: () => -getDistance(), duration: 1, ease: 'none' },
            0,
          )

          return () => {
            delete section.dataset.atfPinned
          }
        },
        section,
      )

      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="objectives"
      className="atf-objectives relative  bg-white py-4"
    >
      <div className="atf-objectives-shell mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionIntro
          title="Objectives of the"
          accentTitle="trade fair"
          description={objectives.intro}
        />

        <div ref={viewportRef} className="atf-objectives-viewport">
          <ol ref={trackRef} className="atf-objectives-track">
            {objectives.items.map((item, index) => {
              const isAccent = index === 2
              return (
                <li key={item.id} data-objective-card className="atf-objectives-item h-full">
                  <article
                    data-atf-tilt
                    className={cn(
                      'atf-lift group atf-chamfer flex h-full flex-col rounded-2xl p-5 transition-colors sm:p-6',
                      isAccent
                        ? 'bg-atf-navy text-white'
                        : 'bg-[#f4efe7] text-atf-navy hover:bg-[#eee6da]',
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <TradeFairIcon
                        name={item.icon}
                        className={cn(
                          'atf-pop size-5',
                          isAccent ? 'text-atf-amber' : 'text-atf-saffron-dark',
                        )}
                      />
                      <span
                        className={cn(
                          'text-xs tabular-nums',
                          isAccent ? 'text-white/50' : 'text-atf-muted',
                        )}
                      >
                        {item.number}
                      </span>
                    </div>

                    <h3 className="mt-6 font-sans text-lg font-medium leading-snug tracking-[-0.015em]">
                      {item.title}
                    </h3>

                    <p
                      className={cn(
                        'mt-2 text-[13px] leading-relaxed',
                        isAccent ? 'text-white/65' : 'text-atf-slate',
                      )}
                    >
                      {item.description}
                    </p>
                  </article>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
