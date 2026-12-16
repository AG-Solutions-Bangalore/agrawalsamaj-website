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
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {leaders.map((leader) => (
          <article
            key={leader.id}
            className="group relative aspect-[3/4.1] overflow-hidden rounded-2xl border border-gold-500/25 bg-gradient-to-b from-brand-700 via-brand-900 to-brand-950 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-gold-400/50 hover:shadow-card"
          >
            <div
              className="pointer-events-none absolute -left-16 -top-16 z-10 size-48 rounded-full bg-gold-400/25 blur-3xl"
              aria-hidden="true"
            />

            {leader.image ? (
              <div className="absolute inset-x-0 top-0 h-[82%] overflow-hidden [mask-image:linear-gradient(to_bottom,black_58%,transparent_96%)]">
                <img
                  src={leader.image}
                  alt={leader.imageAlt ?? `${leader.name}, ${leader.role}, ${leader.wingName}`}
                  title={`${leader.name} — ${leader.role}`}
                  width={480}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover object-top transition duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-brand-950/40 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="absolute inset-x-0 top-0 flex h-[82%] items-center justify-center overflow-hidden bg-brand-800 [mask-image:linear-gradient(to_bottom,black_58%,transparent_96%)]">
                <span className="font-display text-7xl font-bold text-cream-50/20" aria-hidden="true">
                  {getInitials(leader.name)}
                </span>
              </div>
            )}

            <span
              aria-hidden="true"
              className="absolute left-3 top-4 z-10 rotate-180 text-[9px] font-bold uppercase tracking-[0.32em] text-cream-50/85 drop-shadow-sm [writing-mode:vertical-rl] sm:left-4 sm:text-[10px]"
            >
              {leader.wingName.split(' ')[0]}
            </span>

            <div className="absolute inset-x-0 bottom-0 z-10 bg-transparent p-3.5 sm:p-4 lg:p-5">
              <p className="mt-2.5 line-clamp-2 text-[9px] font-bold uppercase leading-relaxed tracking-[0.18em] text-gold-300">
                {leader.wingName}
              </p>
              <h3 className="mt-1 line-clamp-2 font-display text-[15px] font-bold leading-tight text-cream-50 sm:text-lg lg:text-xl">
                {leader.name}
              </h3>
              <p className="mt-1 truncate text-[11px] font-medium text-cream-100/75 sm:text-xs">{leader.role}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
