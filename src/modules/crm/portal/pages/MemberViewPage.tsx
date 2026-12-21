import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import {
  Briefcase,
  Calendar,
  FileText,
  Heart,
  Home,
  Info,
  Mail,
  MapPin,
  Phone,
  User,
  Users,
} from 'lucide-react'
import { PageError } from '@/components/common'
import { Badge } from '@/components/ui'
import { API_CONFIG, ROUTES } from '@/constants'
import { resolveApiImageUrl } from '@/lib/http-client'
import { formatDate, parseDate } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import { fetchCrmMemberView } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmDetailSkeleton } from '../components/skeletons'
import { apiAssetUrl } from '../components/useFilePreview'
import type { CrmFamilyMember, CrmMember, CrmMemberView } from '../types'

type IconType = React.ComponentType<{ className?: string }>

/** True when the API value is absent or a MySQL zero date. */
function hasValue(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return false
    if (/^0000-00-00/.test(text)) return false
    return true
  }
  return true
}

/** `DD-MM-YYYY` for API dates, or null when missing/unparseable. */
function dateDMY(value: unknown): string | null {
  if (!hasValue(value)) return null
  if (!parseDate(value)) return null
  return formatDate(value)
}

/** `DD MMM YYYY` for family member dates (reference uses moment `DD MMM YYYY`). */
function dateDMMMY(value: unknown): string | null {
  if (!hasValue(value)) return null
  if (!parseDate(value)) return null
  return formatDate(value, { day: '2-digit', month: 'short', year: 'numeric' })
}

function MemberPhoto({
  src,
  fallbackSrc,
  alt,
}: {
  src?: string
  fallbackSrc?: string
  alt: string
}) {
  const [current, setCurrent] = useState(src)
  useEffect(() => setCurrent(src), [src])

  if (!current) {
    return (
      <span className="grid size-full place-items-center text-xs font-semibold text-stone-500">
        No photo
      </span>
    )
  }

  return (
    <img
      src={current}
      alt={alt}
      className="size-full object-cover"
      onError={() => {
        if (fallbackSrc && current !== fallbackSrc) setCurrent(fallbackSrc)
        else setCurrent(undefined)
      }}
    />
  )
}

function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value?: string | number | null
  icon?: IconType
}) {
  const shown = hasValue(value) ? String(value) : null
  return (
    <div className="flex items-start gap-3 rounded-xl border border-black/[0.05] bg-[#faf9f7] px-3.5 py-3">
      {Icon ? <Icon className="mt-0.5 size-4 shrink-0 text-brand-600" /> : null}
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">{label}</p>
        {shown ? (
          <p className="mt-0.5 break-words text-sm font-semibold text-stone-900">{shown}</p>
        ) : (
          <p className="mt-0.5 text-sm font-normal italic text-stone-400">Not provided</p>
        )}
      </div>
    </div>
  )
}

function SectionCard({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: IconType
  children: React.ReactNode
}) {
  return (
    <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Icon className="size-4" />
        </span>
        <h2 className="font-display text-[17px] font-semibold text-stone-900">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function SubCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-black/[0.05] bg-white">
      <h4 className="px-4 pt-3 text-xs font-bold uppercase tracking-[0.12em] text-stone-700">
        {title}
      </h4>
      <div className="p-2 sm:p-3">{children}</div>
    </div>
  )
}

export function MemberViewPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const state = location.state as { from?: string } | null
  const from = state?.from ?? ROUTES.crmNewRegistrations

  const { data, error, reload } = useLoader<CrmMemberView>(
    () => fetchCrmMemberView(id),
    id,
  )

  if (error) {
    return (
      <PageError
        message="Could not load this member profile. Please try again."
        onRetry={reload}
      />
    )
  }
  if (!data) return <CrmDetailSkeleton label="Loading member profile..." />

  const member: CrmMember = data.member ?? {}
  const family: CrmFamilyMember[] = data.family ?? []
  const image =
    resolveApiImageUrl(data.imageUrls, 'Member', member.agrawal_image) ??
    apiAssetUrl(API_CONFIG.memberImagesUrl, member.agrawal_image)
  const noImageUrl = data.imageUrls?.find(
    (entry) => entry.image_for.toLowerCase() === 'no image',
  )?.image_url
  const anniversary = member.anniversary_date ?? member.f_mannidate

  return (
    <div>
      <CrmPageHeader
        title={member.name || 'Member Profile'}
        description={`Membership ID: ${member.user_mid || 'Pending'}`}
        backTo={from}
        backLabel="Back"
      />

      <div className="space-y-6">
        {/* Header card: photo, name, MID badge (reference `MemberView.jsx`) */}
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="size-24 shrink-0 overflow-hidden rounded-2xl border border-black/[0.06] bg-stone-100">
              <MemberPhoto
                src={image}
                fallbackSrc={noImageUrl}
                alt={member.name ?? 'Member'}
              />
            </div>
            <div className="min-w-0 text-center sm:text-left">
              <h2 className="break-words font-display text-2xl font-semibold text-stone-900">
                {member.name || '—'}
              </h2>
              <div className="mt-2 flex justify-center sm:justify-start">
                <Badge tone="brand">MID: {member.user_mid || 'Pending'}</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <SectionCard title="Personal Information" icon={User}>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <InfoItem label="Full Name" icon={User} value={member.name} />
            <InfoItem label="Gender" icon={Info} value={member.user_gender} />
            <InfoItem label="Gotra" icon={Info} value={member.gotra} />
            <InfoItem label="State" icon={MapPin} value={member.state} />
            <InfoItem label="Mobile" icon={Phone} value={member.user_mobile_number} />
            <InfoItem label="Email" icon={Mail} value={member.email} />
            <InfoItem
              label="Date Of Birth"
              icon={Calendar}
              value={dateDMY(member.user_dob)}
            />
            <InfoItem label="Blood Group" icon={Heart} value={member.user_blood} />
            <InfoItem
              label="Qualification"
              icon={FileText}
              value={member.user_qualification}
            />
            <InfoItem label="Native Place" icon={MapPin} value={member.native_place} />
            <InfoItem
              label="Document Type"
              icon={FileText}
              value={member.user_proof_identification}
            />
            <InfoItem label="PAN Card" icon={FileText} value={member.user_pan_no} />
          </div>
        </SectionCard>

        {/* Family Information */}
        <SectionCard title="Family Information" icon={Users}>
          <div className="space-y-4">
            <SubCard title="Father's Details">
              <div className="grid gap-2 sm:grid-cols-3">
                <InfoItem label="Father Name" icon={User} value={member.father_name} />
                <InfoItem
                  label="Father DOB"
                  icon={Calendar}
                  value={dateDMY(member.father_dob)}
                />
                <InfoItem
                  label="Father Mobile"
                  icon={Phone}
                  value={member.father_mobile}
                />
              </div>
            </SubCard>

            <SubCard
              title={`Marital Info - Status : ${member.married || 'Not provided'}`}
            >
              {member.married === 'Yes' ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  <InfoItem
                    label="Anniversary Date"
                    icon={Calendar}
                    value={dateDMY(anniversary)}
                  />
                  <InfoItem label="Spouse Name" icon={User} value={member.spouse_name} />
                  <InfoItem
                    label="Spouse Mobile"
                    icon={Phone}
                    value={member.spouse_mobile}
                  />
                  <InfoItem
                    label="Spouse Qualification"
                    icon={FileText}
                    value={member.spouse_qualification}
                  />
                  <InfoItem
                    label="Spouse DOB"
                    icon={Calendar}
                    value={dateDMY(member.spouse_dob)}
                  />
                  <InfoItem
                    label="Spouse Blood Group"
                    icon={Heart}
                    value={member.spouse_blood_group}
                  />
                </div>
              ) : null}
            </SubCard>
          </div>
        </SectionCard>

        {/* Contact Information */}
        <SectionCard title="Contact Information" icon={Home}>
          <div className="space-y-4">
            <SubCard title="Residential Address">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                <InfoItem
                  label="Address"
                  icon={MapPin}
                  value={member.residential_add}
                />
                <InfoItem label="City" icon={MapPin} value={member.residential_city} />
                <InfoItem
                  label="Landmark"
                  icon={MapPin}
                  value={member.residential_landmark}
                />
                <InfoItem
                  label="Pincode"
                  icon={MapPin}
                  value={member.residential_pin}
                />
              </div>
            </SubCard>

            <SubCard title="Office Address">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                <InfoItem
                  label="Office Address"
                  icon={Briefcase}
                  value={member.office_add}
                />
                <InfoItem
                  label="Office City"
                  icon={Briefcase}
                  value={member.office_city}
                />
                <InfoItem
                  label="Office Landmark"
                  icon={MapPin}
                  value={member.office_landmark}
                />
                <InfoItem
                  label="Office Phone"
                  icon={Phone}
                  value={member.office_phone}
                />
                <InfoItem label="Office Pin" icon={MapPin} value={member.office_pin} />
              </div>
            </SubCard>
          </div>
        </SectionCard>

        {/* Introduction Information */}
        <SectionCard title="Introduction Information" icon={User}>
          <div className="grid gap-3 sm:grid-cols-3">
            <InfoItem label="Introduced By" icon={User} value={member.f_mintroby} />
            <InfoItem label="Membership no" icon={Info} value={member.f_mmemno} />
            <InfoItem label="Mobile No" icon={Info} value={member.f_mintrophone} />
            <div className="sm:col-span-2">
              <InfoItem
                label="Address"
                icon={MapPin}
                value={member.f_mintroadd}
              />
            </div>
            <InfoItem
              label="Member of Other Organizations"
              icon={User}
              value={member.f_motherorga}
            />
            {member.f_motherorga === 'Yes' ? (
              <div className="grid gap-3 sm:col-span-3 sm:grid-cols-3">
                <InfoItem label="Org Name" icon={FileText} value={member.org_name} />
                <InfoItem label="Org Type" icon={FileText} value={member.org_type} />
                <InfoItem
                  label="Org Products"
                  icon={FileText}
                  value={member.org_product}
                />
              </div>
            ) : null}
          </div>
        </SectionCard>

        {/* Family Members table (reference columns fixed: Name, Relation, Gender, DOB) */}
        {family.length > 0 ? (
          <SectionCard title="Family Members" icon={Users}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06] bg-[#faf9f7] text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                    <th className="rounded-l-xl px-4 py-3">Name</th>
                    <th className="px-4 py-3">Relation</th>
                    <th className="px-4 py-3">Gender</th>
                    <th className="rounded-r-xl px-4 py-3">DOB</th>
                  </tr>
                </thead>
                <tbody>
                  {family.map((item, index) => (
                    <tr
                      key={item.id ?? index}
                      className="border-b border-black/[0.04] last:border-0"
                    >
                      <td className="px-4 py-3 font-semibold text-stone-900">
                        {hasValue(item.family_member_name)
                          ? String(item.family_member_name)
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {hasValue(item.family_member_relation)
                          ? String(item.family_member_relation)
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {hasValue(item.family_member_gender)
                          ? String(item.family_member_gender)
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-stone-500">
                        {dateDMMMY(item.family_member_dob) ?? '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        ) : null}
      </div>
    </div>
  )
}
