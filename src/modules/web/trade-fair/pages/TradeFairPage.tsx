import { useEffect } from 'react'
import { PageError, PageLoading } from '@/components/common'
import { useLoader } from '@/lib/use-loader'
import { getTradeFairData, getTradeFairSnapshot } from '../api/trade-fair.api'
import { ScrollProgress } from '../components/ScrollProgress'
import { ScrollTrigger } from '../lib/motion'
import { CommitteeSection } from '../components/CommitteeSection'
import { EntrepreneursSection } from '../components/EntrepreneursSection'
import { ExhibitorsSection } from '../components/ExhibitorsSection'
import { GallerySection } from '../components/GallerySection'
import { HighlightsStrip } from '../components/HighlightsStrip'
import { ImpactSection } from '../components/ImpactSection'
import { ObjectivesSection } from '../components/ObjectivesSection'
import { PartnersSection } from '../components/PartnersSection'
import { PillarsSection } from '../components/PillarsSection'
import { PublicitySection } from '../components/PublicitySection'
import { SponsorshipSection } from '../components/SponsorshipSection'
import { StallsSection } from '../components/StallsSection'
import { TradeFairHero } from '../components/TradeFairHero'
import { VenueSection } from '../components/VenueSection'

/**
 * Agrawal Trade Fair 2.0 — 2027 page.
 * Rendered inside the shared `WebLayout` so it uses the website's common
 * navigation bar and footer, while keeping its own page theme and sections.
 */
export function TradeFairPage() {
  const { data: content, error, reload } = useLoader(
    getTradeFairData,
    'trade-fair',
    getTradeFairSnapshot,
  )

  // Sections mount together once content resolves; re-measure once late
  // images and web fonts settle so reveal triggers stay aligned.
  useEffect(() => {
    if (!content) return
    let cancelled = false
    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh()
    }
    const timer = window.setTimeout(refresh, 250)
    window.addEventListener('load', refresh)
    void document.fonts?.ready.then(refresh, () => {})
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('load', refresh)
    }
  }, [content])

  if (error && !content) {
    return (
      <PageError message="Could not load Agrawal Trade Fair 2.0 details." onRetry={reload} />
    )
  }

  if (!content) return <PageLoading label="Loading Agrawal Trade Fair 2.0…" />

  return (
    <div id="top" className="bg-atf-ivory text-atf-navy">
      <ScrollProgress />
      <TradeFairHero content={content} />
      <HighlightsStrip content={content} />
      <PillarsSection content={content} />
      <EntrepreneursSection content={content} />
      <ObjectivesSection content={content} />
      <StallsSection content={content} />
      <SponsorshipSection content={content} />
      {/* <PartnersSection content={content} /> */}
      <ImpactSection content={content} />
      <GallerySection content={content} />
      {/* <ExhibitorsSection content={content} /> */}
      <PublicitySection content={content} />
      <VenueSection content={content} />
      <CommitteeSection content={content} />
    </div>
  )
}
