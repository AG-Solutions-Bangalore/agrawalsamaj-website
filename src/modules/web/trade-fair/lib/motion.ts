import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Register once on the client. On the server (prerender) effects never run.
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export { gsap, ScrollTrigger, useGSAP }

/** Shared motion tokens so every Trade Fair 2.0 reveal feels consistent. */
export const ATF_MOTION = {
  ease: 'power3.out',
  duration: 0.65,
  stagger: 0.06,
  y: 18,
  start: 'top 88%',
} as const

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Re-measure ScrollTrigger positions after layout changes (tab switches,
 * pagination, filtering) once the browser has painted the new layout.
 */
export function refreshScrollTriggers(): void {
  if (typeof window === 'undefined') return
  window.requestAnimationFrame(() => {
    ScrollTrigger.refresh()
  })
}
