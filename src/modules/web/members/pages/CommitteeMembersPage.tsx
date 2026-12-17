import { useMemo, useState } from 'react'
import { Award, Users } from 'lucide-react'
import { PageError, PageHero, PageLoading, SectionHeading } from '@/components/common'
import { Button } from '@/components/ui/button'
import type { WingId } from '@/constants'
import { useCommitteeMembers } from '../hooks/useCommitteeMembers'
import { MemberCard } from '../components/MemberCard'
import { WingTabs } from '../components/WingTabs'

interface CommitteeMembersPageProps {
  wingId?: WingId
}

export function CommitteeMembersPage({ wingId }: CommitteeMembersPageProps) {
  const [query, setQuery] = useState('')
  const { data, error, reload } = useCommitteeMembers(wingId)

  const normalizedQuery = query.trim().toLowerCase()

  const filteredSections = useMemo(() => {
    if (!data) return []
    return data.sections
      .map((section) => {
        if (!normalizedQuery) return section
        const matches = (name: string, role: string) =>
          name.toLowerCase().includes(normalizedQuery) || role.toLowerCase().includes(normalizedQuery)
        return {
          ...section,
          officeBearers: section.officeBearers.filter((m) => matches(m.name, m.role)),
          members: section.members.filter((m) => matches(m.name, m.role)),
        }
      })
      .filter((section) => section.officeBearers.length > 0 || section.members.length > 0)
  }, [data, normalizedQuery])

  if (error) {
    return <PageError message="Could not load committee members." onRetry={reload} />
  }

  if (!data) {
    return <PageLoading label="Loading committee members…" />
  }

  const heroTitle = data.activeWing ? data.activeWing.name : 'All Committee Members'
  const heroDescription = data.activeWing
    ? data.activeWing.description
    : 'Meet the office bearers and members across the Main Executive Committee, Yuva Committee, and Mahila Committee serving Agrawal Samaj Karnataka.'
  const hasMembers = data.totalCount > 0

  return (
    <>
      <PageHero eyebrow="Samaj Leadership & Wings" title={heroTitle} description={heroDescription} />

      <div className="ask-page-bg py-10 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          <WingTabs
            wings={data.wings}
            totalCount={data.totalCount}
            query={query}
            onQueryChange={setQuery}
          />

          {filteredSections.length === 0 ? (
            <div className="rounded-2xl border border-gold-500/20 bg-white px-6 py-14 text-center shadow-soft">
              {hasMembers ? (
                <>
                  <p className="font-display text-xl font-bold text-brand-900">No matching members found</p>
                  <p className="mt-1.5 text-sm text-muted">Try clearing your search or switching committee wings.</p>
                  <Button variant="outline" size="sm" className="mt-4" onClick={() => setQuery('')}>
                    Clear search
                  </Button>
                </>
              ) : (
                <>
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-cream-100 text-brand-700">
                    <Users className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-display text-xl font-bold text-brand-900">No committee members available</p>
                  <p className="mt-1.5 text-sm text-muted">
                    Committee members haven’t been added to the CRM yet. Please check back soon.
                  </p>
                </>
              )}
            </div>
          ) : (
            filteredSections.map((section) => {
              const wingTotal = section.officeBearers.length + section.members.length
              return (
                <section key={section.wing.id} className="space-y-8">
                  <SectionHeading
                    title={section.wing.name}
                    eyebrow={`${wingTotal} Members`}
                    description={section.wing.description}
                    icon={<Users className="size-4" />}
                  />

                  {section.officeBearers.length > 0 ? (
                    <div>
                      <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-brand-900">
                        <Award className="size-4 text-gold-600" />
                        Office Bearers ({section.officeBearers.length})
                      </h3>
                      <div className="grid grid-cols-1 gap-5 min-[500px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {section.officeBearers.map((member) => (
                          <MemberCard key={member.id} member={member} wingLabel={section.wing.shortName} />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {section.members.length > 0 ? (
                    <div>
                      <h3 className="mb-4 font-display text-lg font-bold text-brand-900">
                        Committee Members ({section.members.length})
                      </h3>
                      <div className="grid grid-cols-1 gap-5 min-[500px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {section.members.map((member) => (
                          <MemberCard key={member.id} member={member} wingLabel={section.wing.shortName} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </section>
              )
            })
          )}
        </div>
      </div>
    </>
  )
}
