import { Building2, Clock, Mail, MapPin, Phone, RefreshCw } from 'lucide-react'
import { PageHero } from '@/components/common'
import { useLayoutCompany } from '@/components/layouts'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ORGANIZATION } from '@/constants'
import { ContactFormCard } from '../components/ContactFormCard'

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`
}

export function ContactPage() {
  const { company, error, reload } = useLayoutCompany()

  return (
    <>
      <PageHero
        eyebrow="Get In Touch"
        title="Contact Us"
        description={ORGANIZATION.mottoEnglish}
      />

      <div className="ask-page-bg py-10 sm:py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="border-gold-500/20 p-6 shadow-soft sm:p-8">
            <h2 className="font-display text-2xl font-bold text-brand-900">Office &amp; Helpline</h2>
            {company?.name && (
              <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-brand-700">
                <Building2 className="size-4 shrink-0" />
                <span>{company.name}</span>
              </p>
            )}

            {!company && error && (
              <div className="mt-5 rounded-xl border border-gold-500/25 bg-cream-100/80 p-4 text-sm text-ink-soft">
                <p>Live office contact details are temporarily unavailable from the server.</p>
                <Button type="button" variant="outline" size="sm" className="mt-3 gap-1.5" onClick={reload}>
                  <RefreshCw className="size-3.5" /> Retry loading details
                </Button>
              </div>
            )}

            {!company && !error && (
              <div className="mt-6 space-y-3 animate-pulse">
                <div className="h-4 w-3/4 rounded bg-cream-200" />
                <div className="h-4 w-1/2 rounded bg-cream-200" />
                <div className="h-4 w-2/3 rounded bg-cream-200" />
              </div>
            )}

            <ul className="mt-6 space-y-5 text-sm text-ink-soft">
              {company?.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-brand-700" />
                  <span>{company.address}</span>
                </li>
              )}
              {(company?.mobile || company?.landline) && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-5 shrink-0 text-brand-700" />
                  <div className="flex flex-col gap-1">
                    {company.mobile && (
                      <a href={toTelHref(company.mobile)} className="-my-1 inline-block py-1 font-semibold text-brand-800 hover:underline">
                        {company.mobile}
                      </a>
                    )}
                    {company.landline && (
                      <a href={toTelHref(company.landline)} className="text-muted hover:text-brand-800">
                        {company.landline}
                      </a>
                    )}
                  </div>
                </li>
              )}
              {company?.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-5 shrink-0 text-brand-700" />
                  <a href={`mailto:${company.email}`} className="-my-1 inline-block py-1 font-semibold text-brand-800 hover:underline">
                    {company.email}
                  </a>
                </li>
              )}
              {(company?.gst || company?.pan) && (
                <li className="rounded-xl border border-gold-500/20 bg-cream-100/70 px-4 py-3 text-xs text-muted">
                  {company.gst && (
                    <p>
                      <span className="font-semibold text-ink">GST:</span> {company.gst}
                    </p>
                  )}
                  {company.pan && (
                    <p className="mt-1">
                      <span className="font-semibold text-ink">PAN:</span> {company.pan}
                    </p>
                  )}
                </li>
              )}
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-5 shrink-0 text-brand-700" />
                <div className="space-y-1">
                  {ORGANIZATION.workingHours.map((slot) => (
                    <p key={slot.days}>
                      <span className="font-semibold text-ink">{slot.days}:</span> {slot.hours}
                    </p>
                  ))}
                </div>
              </li>
            </ul>
          </Card>

          <ContactFormCard />
        </div>
      </div>
    </>
  )
}
