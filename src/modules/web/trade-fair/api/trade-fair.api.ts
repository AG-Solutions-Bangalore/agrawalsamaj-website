import { TRADE_FAIR } from '@/constants'
import { clone } from '@/lib/local-store'
import type { TradeFairPageData } from '../types'

/**
 * Synchronous snapshot used for SSG prerendering and as the `useLoader`
 * initial value so the page renders fully without a network round-trip.
 */
export function getTradeFairSnapshot(): TradeFairPageData {
  return clone(TRADE_FAIR)
}

/**
 * Trade Fair content is published from the single-file constants module.
 * The async boundary keeps the page compatible with `useLoader` and leaves a
 * clean seam if the event data moves to a CRM endpoint later.
 */
export async function getTradeFairData(): Promise<TradeFairPageData> {
  return clone(TRADE_FAIR)
}
