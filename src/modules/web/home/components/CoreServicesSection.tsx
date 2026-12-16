import { Check, HandHeart } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { ROUTES, type CoreService } from '@/constants'
import { serviceIconMap } from './icon-map'

interface CoreServicesSectionProps {
  services: CoreService[]
}

export function CoreServicesSection({ services }: CoreServicesSectionProps) {
  return (
    <section>
      <SectionHeading
        title="Core Services"
        eyebrow="How we serve the community"
        icon={<HandHeart className="size-4" />}
        action={<ViewAllLink to={ROUTES.services} compact>Explore Services</ViewAllLink>}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {services.map((service) => {
          const Icon = serviceIconMap[service.icon]
          return (
            <article
              key={service.id}
              className="flex h-full flex-col rounded-2xl border border-gold-500/20 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card sm:p-6"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-950 text-gold-200 shadow-soft">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-brand-900 sm:text-xl">{service.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
              <ul className="mt-4 space-y-2">
                {service.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2 text-xs font-medium text-ink-soft">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-gold-600" />
                    <span className="min-w-0">{highlight}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                <ButtonLink to={service.to} variant="outline" size="sm">
                  {service.cta}
                </ButtonLink>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
