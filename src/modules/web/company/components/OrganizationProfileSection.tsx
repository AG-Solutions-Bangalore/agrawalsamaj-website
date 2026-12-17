import { Building2, Quote, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ABOUT_PAGE, ORGANIZATION } from '@/constants'
import { useCompany } from '../hooks/useCompany'
import { AboutHeading } from './AboutHeading'
import { CompanyDetailsCard } from './CompanyDetailsCard'

export function OrganizationProfileSection() {
  const { data: company, error, reload } = useCompany()

  return (
    <section className="border-y border-gold-500/15 bg-cream-100/60 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-12">
          <div className="min-w-0">
            <AboutHeading
              eyebrow={ABOUT_PAGE.profileHeading.eyebrow}
              title={ABOUT_PAGE.profileHeading.title}
              description={ABOUT_PAGE.profileHeading.description}
              icon={<Building2 className="size-3.5" />}
            />

            <div className="mt-6 rounded-2xl border border-gold-500/25 bg-white/85 p-5 shadow-soft sm:p-6">
              <Quote className="size-5 text-gold-500" aria-hidden="true" />
              <p className="mt-3 text-base font-semibold leading-relaxed text-brand-900">
                {ORGANIZATION.mottoHindi}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{ORGANIZATION.mottoEnglish}</p>
            </div>
          </div>

          <div className="min-w-0">
            {error ? (
              <Card className="border-gold-500/20 bg-white/95 p-6 text-center shadow-soft sm:p-8">
                <p className="font-display text-xl font-bold text-brand-900">
                  Organization profile is unavailable
                </p>
                <p className="mt-1.5 text-sm text-muted">
                  We could not load the {ORGANIZATION.displayName} profile right now.
                </p>
                <Button variant="outline" size="sm" className="mt-4" onClick={reload}>
                  <RefreshCw className="size-3.5" aria-hidden="true" /> Try again
                </Button>
              </Card>
            ) : company ? (
              <CompanyDetailsCard company={company} />
            ) : (
              <Card
                className="border-gold-500/20 bg-white/95 p-6 shadow-soft sm:p-8"
                role="status"
                aria-label="Loading organization profile"
              >
                <div className="animate-pulse space-y-4">
                  <div className="h-7 w-2/3 rounded-full bg-cream-200" />
                  <div className="h-4 w-full rounded-full bg-cream-200" />
                  <div className="space-y-3 pt-2">
                    <div className="h-4 w-11/12 rounded-full bg-cream-200" />
                    <div className="h-4 w-3/4 rounded-full bg-cream-200" />
                    <div className="h-4 w-4/5 rounded-full bg-cream-200" />
                  </div>
                  <div className="flex gap-2 pt-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="size-9 rounded-full bg-cream-200" />
                    ))}
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
