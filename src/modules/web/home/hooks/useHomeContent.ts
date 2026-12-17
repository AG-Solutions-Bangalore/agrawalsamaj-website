import { useLoader } from '@/lib/use-loader'
import { getHomeContent, getHomeContentSnapshot } from '../api/home.api'
import type { HomeContent } from '../types'

export function useHomeContent() {
  return useLoader<HomeContent>(getHomeContent, 'home', getHomeContentSnapshot)
}
