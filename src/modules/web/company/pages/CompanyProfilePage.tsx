import { PageError, PageHero, PageLoading } from '@/components/common'
import { CompanyDetailsCard } from '../components/CompanyDetailsCard'
import { useCompany } from '../hooks/useCompany'

export function CompanyProfilePage() {
  const { data: company, error, reload } = useCompany()

  if (error) return <PageError message="Could not load organization profile." onRetry={reload} />
  if (!company) return <PageLoading label="Loading organization profile…" />

  return (
    <>
      <PageHero eyebrow="Organization Profile" title={company.name || 'Organization Profile'} description={company.about} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <CompanyDetailsCard company={company} />
      </div>
    </>
  )
}
