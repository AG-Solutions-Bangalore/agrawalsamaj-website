import { Users } from 'lucide-react'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { ROUTES, type HomeLeader } from '@/constants'
import { getInitials } from '@/lib/utils'

interface LeadershipSectionProps {
  leaders: HomeLeader[]
}

export function LeadershipSection({ leaders }: LeadershipSectionProps) {
  return (
    <section>
      <SectionHeading
        title="Executive Committee & Leadership"
        icon={<Users className="size-4" />}
        action={<ViewAllLink to={ROUTES.membersCommittee}>View Committee Members</ViewAllLink>}
      />
      <div className="rounded-2xl border border-gold-500/20 bg-white p-5 shadow-soft sm:p-6">
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {leaders.map((leader) => (
            <div key={leader.id} className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-gold-300 bg-gradient-to-br from-brand-700 to-brand-950 font-display text-lg font-bold text-cream-50 shadow-soft">
                {getInitials(leader.name)}
              </span>
              <div className="min-w-0">
                <p className="font-display text-base font-bold leading-snug text-brand-900">{leader.name}</p>
                <p className="mt-0.5 text-sm text-muted">{leader.role}</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-600">
                  {leader.wingName}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
