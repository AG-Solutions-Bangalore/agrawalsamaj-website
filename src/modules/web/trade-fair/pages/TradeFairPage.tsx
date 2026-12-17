import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { PageError, PageLoading, useSmoothScroll } from '@/components/common'
import { useLoader } from '@/lib/use-loader'
import { getTradeFairData, getTradeFairSnapshot } from '../api/trade-fair.api'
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
import { TradeFairFooter } from '../components/TradeFairFooter'
import { TradeFairHero } from '../components/TradeFairHero'
import { TradeFairNavbar } from '../components/TradeFairNavbar'
import { VenueSection } from '../components/VenueSection'

/**
 * Dedicated Agrawal Trade Fair 2.0 — 2027 page.
 * Rendered as a standalone route with its own Trade Fair navbar and footer,
 * served from the single-file constants via the module API and prerendered
 * from the synchronous snapshot.
 */
export function TradeFairPage() {
  const { pathname, hash } = useLocation()
  const { scrollTo } = useSmoothScroll()
  const { data: content, error, reload } = useLoader(
    getTradeFairData,
    'trade-fair',
    getTradeFairSnapshot,
  )

  useEffect(() => {
    if (hash) {
      scrollTo(hash)
      return
    }
    scrollTo(0, { immediate: true })
  }, [pathname, hash, scrollTo])

  if (error && !content) {
    return (
      <PageError message="Could not load Agrawal Trade Fair 2.0 details." onRetry={reload} />
    )
  }

  if (!content) return <PageLoading label="Loading Agrawal Trade Fair 2.0…" />

  return (
    <div id="top" className="min-h-screen bg-white text-atf-navy">
      <TradeFairNavbar content={content} />
      <main>
        <TradeFairHero content={content} />
        <HighlightsStrip content={content} />
        <PillarsSection content={content} />
        <EntrepreneursSection content={content} />
        <ObjectivesSection content={content} />
        <StallsSection content={content} />
        <SponsorshipSection content={content} />
        <PartnersSection content={content} />
        <ImpactSection content={content} />
        <GallerySection content={content} />
        <ExhibitorsSection content={content} />
        <PublicitySection content={content} />
        <VenueSection content={content} />
        <CommitteeSection content={content} />
      </main>
      <TradeFairFooter content={content} />
    </div>
  )
}
