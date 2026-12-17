import { Link } from 'react-router-dom'
import { ROUTES, imageAsset } from '@/constants'

const BANNER_SRC = imageAsset('hero-event-image01.webp')
const BANNER_ALT =
  'Agrawal Trade Fair 2.0 — Mega B2B & B2C Business Expo, 23rd & 24th January 2027 at Princess Shrine, Palace Ground, Gate No. 9, Bengaluru'

/**
 * Static Agrawal Trade Fair 2.0 banner shown while the dynamic
 * Upcoming Events & Gatherings block is commented out on the home page.
 */
export function EventBanner() {
  return (
    <Link
      to={ROUTES.tradeFair}
      aria-label="Agrawal Trade Fair 2.0 — 23rd & 24th January 2027, Palace Ground, Bengaluru"
      className="group block overflow-hidden rounded-2xl border border-gold-500/25 bg-white shadow-soft transition hover:border-gold-400/60 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
    >
      <img
        src={BANNER_SRC}
        alt={BANNER_ALT}
        width={1600}
        height={533}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full object-contain transition-transform duration-500 group-hover:scale-[1.01]"
      />
    </Link>
  )
}
