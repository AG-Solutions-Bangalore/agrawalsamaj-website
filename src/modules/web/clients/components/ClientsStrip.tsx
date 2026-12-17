import { Building } from 'lucide-react'
import { SectionHeading } from '@/components/common'
import { useClients } from '../hooks/useClients'

export function ClientsStrip() {
  const { data: clients } = useClients()

  if (!clients || clients.length === 0) return null

  return (
    <section className="border-t border-gold-500/15 bg-cream-100/50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title="Associated Institutions & Partners"
          eyebrow="Our Network"
          icon={<Building className="size-4" />}
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {clients.map((client) => {
            const inner = (
              <div className="flex h-20 items-center justify-center rounded-2xl border border-gold-500/20 bg-white p-4 shadow-soft transition hover:border-gold-400">
                {client.image ? (
                  <img
                    src={client.image}
                    alt={client.name}
                    loading="lazy"
                    className="max-h-12 w-auto object-contain"
                  />
                ) : (
                  <span className="text-center font-display text-xs font-bold text-brand-900">
                    {client.name}
                  </span>
                )}
              </div>
            )

            return client.url ? (
              <a key={client.id} href={client.url} target="_blank" rel="noreferrer">
                {inner}
              </a>
            ) : (
              <div key={client.id}>{inner}</div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
