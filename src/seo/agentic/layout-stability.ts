export interface LayoutStabilityGuideline {
  id: string
  title: string
  recommendation: string
}

export const LAYOUT_STABILITY_GUIDELINES: readonly LayoutStabilityGuideline[] = [
  {
    id: 'image-dimensions',
    title: 'Reserve image space',
    recommendation:
      'Provide explicit width and height attributes or CSS aspect-ratio containers on all content and lazy-loaded images.',
  },
  {
    id: 'font-swap',
    title: 'Use font-display: swap with local variable fonts',
    recommendation:
      'Self-host WOFF2 fonts with font-display: swap to avoid invisible text and minimize reflow shifts.',
  },
  {
    id: 'dynamic-reservations',
    title: 'Avoid unreserved dynamic insertions',
    recommendation:
      'Reserve vertical space or hydrate non-visual head tags outside layout containers so interactive controls stay stationary for agents.',
  },
] as const

export interface LayoutStabilityAuditSummary {
  supported: boolean
  clsScore: number | null
  clsRating: 'good' | 'needs-improvement' | 'poor' | 'unavailable'
  unsizedImages: string[]
  fontsLoaded: boolean
}

function hasReservedAspectOrSize(img: HTMLImageElement): boolean {
  if (img.hasAttribute('width') && img.hasAttribute('height')) {
    return true
  }
  if (typeof window === 'undefined') return true

  const style = window.getComputedStyle(img)
  if (style.aspectRatio && style.aspectRatio !== 'auto') {
    return true
  }

  const parent = img.parentElement
  if (parent) {
    const parentStyle = window.getComputedStyle(parent)
    const hasReservedParent =
      (parentStyle.aspectRatio && parentStyle.aspectRatio !== 'auto') ||
      (parentStyle.minHeight && parentStyle.minHeight !== '0px') ||
      (parentStyle.height && parentStyle.height !== 'auto')
    if (hasReservedParent) return true
  }

  return false
}

/**
 * Inspects layout stability signals in the browser (CLS entries, image space
 * reservations, and font loading status). SSR-safe.
 */
export function auditLayoutStability(): LayoutStabilityAuditSummary {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return {
      supported: false,
      clsScore: null,
      clsRating: 'unavailable',
      unsizedImages: [],
      fontsLoaded: false,
    }
  }

  const unsizedImages: string[] = []
  document.querySelectorAll('img').forEach((img) => {
    if (!hasReservedAspectOrSize(img)) {
      unsizedImages.push(img.getAttribute('src') ?? '<img>')
    }
  })

  let clsScore: number | null = null
  if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
    const shifts = performance.getEntriesByType('layout-shift') as Array<
      PerformanceEntry & { value?: number; hadRecentInput?: boolean }
    >
    if (shifts.length > 0) {
      clsScore = shifts
        .filter((entry) => !entry.hadRecentInput)
        .reduce((sum, entry) => sum + (entry.value ?? 0), 0)
    } else {
      clsScore = 0
    }
  }

  const clsRating =
    clsScore === null
      ? 'unavailable'
      : clsScore <= 0.1
        ? 'good'
        : clsScore <= 0.25
          ? 'needs-improvement'
          : 'poor'

  const fontsLoaded =
    typeof document.fonts !== 'undefined' && document.fonts.status === 'loaded'

  return {
    supported: true,
    clsScore,
    clsRating,
    unsizedImages,
    fontsLoaded,
  }
}
