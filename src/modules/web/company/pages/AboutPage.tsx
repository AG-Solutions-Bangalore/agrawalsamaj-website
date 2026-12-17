import { PageHero } from '@/components/common'
import { ABOUT_PAGE, AGRASEN_HERITAGE } from '@/constants'
import { AboutChaptersSection } from '../components/AboutChaptersSection'
import { AboutCta } from '../components/AboutCta'
import { AboutStorySection } from '../components/AboutStorySection'
import { HonorsSection } from '../components/HonorsSection'
import { IdealsSection } from '../components/IdealsSection'
import { ImpactSection } from '../components/ImpactSection'
import { JayantiBanner } from '../components/JayantiBanner'
import { OneBrickSection } from '../components/OneBrickSection'
import { OrganizationProfileSection } from '../components/OrganizationProfileSection'

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={ABOUT_PAGE.eyebrow}
        title={ABOUT_PAGE.title}
        description={ABOUT_PAGE.description}
      >
        <dl className="flex flex-wrap gap-2">
          {AGRASEN_HERITAGE.quickFacts.map((fact) => (
            <div
              key={fact.id}
              className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-white/10 px-3.5 py-1.5 text-xs backdrop-blur-sm"
            >
              <dt className="font-semibold text-gold-300">{fact.label}</dt>
              <dd className="text-cream-50">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <div className="ask-page-bg">
        <AboutStorySection />
        <AboutChaptersSection />
        <OneBrickSection />
        <IdealsSection />
        <JayantiBanner />
        <HonorsSection />
        <ImpactSection />
        <OrganizationProfileSection />
        <AboutCta />
      </div>
    </>
  )
}
