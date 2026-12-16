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
        action={<ViewAllLink to={ROUTES.membersCommittee} compact>View Committee Members</ViewAllLink>}
      />
      <div className="rounded-2xl border border-gold-500/20 bg-white/95 p-5 shadow-soft sm:px-6 sm:py-5">
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {leaders.map((leader) => (
            <div key={leader.id} className="flex items-center gap-3.5">
              {leader.image ? (
                <img
                  src={leader.image}
                  alt={leader.imageAlt ?? `${leader.name}, ${leader.role}, ${leader.wingName}`}
                  title={`${leader.name} — ${leader.role}`}
                  width={200}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  className="size-14 shrink-0 rounded-full border-2 border-gold-300 bg-cream-100 object-cover object-top shadow-soft"
                />
              ) : (
                <span className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-gold-300 bg-gradient-to-br from-brand-700 to-brand-950 font-display text-base font-bold text-cream-50 shadow-soft">
                  {getInitials(leader.name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold leading-snug text-ink sm:text-base">{leader.name}</p>
                <p className="mt-0.5 truncate text-xs text-ink-soft">{leader.role}</p>
                <p className="mt-0.5 truncate text-[10px] font-bold uppercase tracking-[0.12em] text-gold-600">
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
