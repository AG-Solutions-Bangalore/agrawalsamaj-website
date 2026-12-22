import { useEffect, type RefObject } from 'react'
import { createAnimatable } from 'animejs'
import { prefersReducedMotion } from './motion'

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'
const MAGNET_STRENGTH = 0.2
const MAGNET_MAX_OFFSET = 5
const TILT_MAX_DEGREES = 3

function clamp(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value))
}

function canAnimate(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return !prefersReducedMotion()
}

function hasFinePointer(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia(FINE_POINTER_QUERY).matches
  )
}

/**
 * Magnetic drift toward the pointer, tactile press feedback (including touch)
 * and a small spring on the trailing arrow chip. Anime.js drives these local
 * pointer transforms; GSAP remains the only owner of scroll timelines.
 */
function bindMagneticPill(node: HTMLElement): () => void {
  if (!canAnimate()) return () => {}

  const motion = createAnimatable(node, {
    x: { duration: 420, ease: 'outQuart' },
    y: { duration: 420, ease: 'outQuart' },
    scale: { duration: 240, ease: 'outCubic' },
  })

  const chip = node.querySelector<HTMLElement>('[data-atf-pill-chip]')
  const chipMotion = chip
    ? createAnimatable(chip, { scale: { duration: 360, ease: 'outCubic' } })
    : null
  const finePointer = hasFinePointer()
  let pressed = false

  const handleMove = (event: PointerEvent) => {
    const rect = node.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    motion.x(clamp(dx * MAGNET_STRENGTH, MAGNET_MAX_OFFSET))
    motion.y(clamp(dy * MAGNET_STRENGTH, MAGNET_MAX_OFFSET))
  }

  const handleEnter = () => {
    chipMotion?.scale(1.07, 420, 'outBack(1.8)')
  }

  const releasePress = () => {
    if (!pressed) return
    pressed = false
    motion.scale(1, 520, 'outBack(1.4)')
  }

  const resetPointer = () => {
    motion.x(0, 500, 'outCubic')
    motion.y(0, 500, 'outCubic')
    chipMotion?.scale(1, 320, 'outCubic')
    releasePress()
  }

  const handleDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    pressed = true
    motion.scale(0.96, 140, 'outCubic')
  }

  if (finePointer) {
    node.addEventListener('pointerenter', handleEnter)
    node.addEventListener('pointermove', handleMove)
    node.addEventListener('pointerleave', resetPointer)
  }
  node.addEventListener('pointerdown', handleDown)
  node.addEventListener('pointercancel', resetPointer)
  window.addEventListener('pointerup', releasePress)

  return () => {
    if (finePointer) {
      node.removeEventListener('pointerenter', handleEnter)
      node.removeEventListener('pointermove', handleMove)
      node.removeEventListener('pointerleave', resetPointer)
    }
    node.removeEventListener('pointerdown', handleDown)
    node.removeEventListener('pointercancel', resetPointer)
    window.removeEventListener('pointerup', releasePress)
    chipMotion?.revert()
    motion.revert()
  }
}

/**
 * Subtle 3D tilt that follows the pointer across a card. The card's own
 * transform is independent of the GSAP-driven track transform, so the pinned
 * Objectives rail keeps scrolling smoothly while a hovered card leans in.
 */
function bindCardTilt(node: HTMLElement): () => void {
  if (!canAnimate() || !hasFinePointer()) return () => {}

  const motion = createAnimatable(node, {
    rotateX: { duration: 520, ease: 'outQuart' },
    rotateY: { duration: 520, ease: 'outQuart' },
  })
  let tilted = false

  const handleMove = (event: PointerEvent) => {
    const rect = node.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    tilted = true
    motion.rotateX(clamp(-py * TILT_MAX_DEGREES * 2, TILT_MAX_DEGREES))
    motion.rotateY(clamp(px * TILT_MAX_DEGREES * 2, TILT_MAX_DEGREES))
  }

  const resetTilt = () => {
    if (!tilted) return
    tilted = false
    motion.rotateX(0, 560, 'outCubic')
    motion.rotateY(0, 560, 'outCubic')
  }

  node.addEventListener('pointermove', handleMove)
  node.addEventListener('pointerleave', resetTilt)
  node.addEventListener('pointercancel', resetTilt)
  window.addEventListener('scroll', resetTilt, { passive: true })

  return () => {
    node.removeEventListener('pointermove', handleMove)
    node.removeEventListener('pointerleave', resetTilt)
    node.removeEventListener('pointercancel', resetTilt)
    window.removeEventListener('scroll', resetTilt)
    motion.revert()
  }
}

/**
 * Wires Anime.js interactions to any Trade Fair markup carrying
 * `data-atf-magnetic` (action pills) or `data-atf-tilt` (cards).
 */
export function useAtfAnimeInteractions(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
): void {
  useEffect(() => {
    const root = rootRef.current
    if (!enabled || !root || !canAnimate()) return

    const cleanups: Array<() => void> = []
    root.querySelectorAll<HTMLElement>('[data-atf-magnetic]').forEach((node) => {
      cleanups.push(bindMagneticPill(node))
    })
    root.querySelectorAll<HTMLElement>('[data-atf-tilt]').forEach((node) => {
      cleanups.push(bindCardTilt(node))
    })

    return () => {
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [enabled, rootRef])
}
