import { Building2, Globe, Mail, MapPin, Phone } from 'lucide-react'
import { SocialLinks } from '@/components/common'
import { Card } from '@/components/ui/card'
import type { CompanyData } from '../types'

interface CompanyDetailsCardProps {
  company: CompanyData
}

export function CompanyDetailsCard({ company }: CompanyDetailsCardProps) {
  return (
    <Card className="border-gold-500/20 p-6 shadow-soft sm:p-8">
      {company.name ? (
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-brand-900">
          <Building2 className="size-5 text-brand-700" />
          {company.name}
        </h2>
      ) : null}
      {company.about ? <p className="mt-2 text-sm leading-relaxed text-ink-soft">{company.about}</p> : null}

      <ul className="mt-5 space-y-3 text-sm text-ink-soft">
        {company.address ? (
          <li className="flex gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand-700" />
            <span>{company.address}</span>
          </li>
        ) : null}
        {company.mobile || company.landline ? (
          <li className="flex gap-2.5">
            <Phone className="mt-0.5 size-4 shrink-0 text-brand-700" />
            <div className="flex flex-col">
              {company.mobile ? (
                <a href={`tel:${company.mobile.replace(/\s+/g, '')}`} className="-my-1 inline-block py-1 font-semibold text-brand-800 hover:underline">
                  {company.mobile}
                </a>
              ) : null}
              {company.landline ? (
                <a href={`tel:${company.landline.replace(/\s+/g, '')}`} className="text-muted hover:text-brand-800">
                  {company.landline}
                </a>
              ) : null}
            </div>
          </li>
        ) : null}
        {company.email ? (
          <li className="flex gap-2.5">
            <Mail className="mt-0.5 size-4 shrink-0 text-brand-700" />
            <a href={`mailto:${company.email}`} className="-my-1 inline-block py-1 font-semibold text-brand-800 hover:underline">
              {company.email}
            </a>
          </li>
        ) : null}
      </ul>

      {company.website ? (
        <a
          href={company.website}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-900 hover:underline"
        >
          <Globe className="size-4 shrink-0" />
          {company.website.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}
        </a>
      ) : null}

      <div className="mt-5 border-t border-gold-500/15 pt-4">
        <SocialLinks />
      </div>

      {company.gst || company.pan ? (
        <div className="mt-5 flex flex-wrap gap-4 border-t border-gold-500/15 pt-4 text-xs text-muted">
          {company.gst ? <span>GST: {company.gst}</span> : null}
          {company.pan ? <span>PAN: {company.pan}</span> : null}
        </div>
      ) : null}
    </Card>
  )
}
