import type { TradeFairContent } from '@/constants'

/** Page payload for the dedicated Agrawal Trade Fair 2.0 — 2027 page. */
export type TradeFairPageData = TradeFairContent

export type CountdownState = 'upcoming' | 'live' | 'ended'

export interface CountdownParts {
  days: number
  hours: number
  minutes: number
  seconds: number
}
