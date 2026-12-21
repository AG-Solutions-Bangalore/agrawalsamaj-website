import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  FileText,
  Heart,
  Home,
  KeyRound,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Printer,
  Users,
} from 'lucide-react'
import { PageError } from '@/components/common'
import { Badge, Button } from '@/components/ui'
import { API_CONFIG, ROUTES, buildRoutePath } from '@/constants'
import { resolveApiImageUrl } from '@/lib/http-client'
import { formatDate } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import {
  fetchCrmMemberView,
  getCrmSession,
  isCrmSuperAdmin,
} from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmDetailSkeleton } from '../components/skeletons'
import { apiAssetUrl } from '../components/useFilePreview'
import type { CrmFamilyMember, CrmMember, CrmMemberView } from '../types'

type IconType = React.ComponentType<{ className?: string }>

interface FieldDef {
  key: string
  label: string
  icon?: IconType
}

interface FieldGroup {
  title: string
  icon: IconType
  fields: FieldDef[]
}

/** Keys that must never be rendered in the member profile. */
const HIDDEN_FIELDS = new Set(['token', 'user_password', 'agrawal_image', 'user_proof_doc'])

const FIELD_GROUPS: FieldGroup[] = [
  {
    title: 'Personal Details',
    icon: Users,
    fields: [
      { key: 'name', label: 'Full Name' },
      { key: 'user_gender', label: 'Gender' },
      { key: 'user_dob', label: 'Date of Birth', icon: Calendar },
      { key: 'user_blood', label: 'Blood Group', icon: Heart },
      { key: 'gotra', label: 'Gotra' },
      { key: 'state', label: 'State', icon: MapPin },
      { key: 'native_place', label: 'Native Place', icon: MapPin },
      { key: 'user_qualification', label: 'Qualification' },
      { key: 'user_proof_identification', label: 'Identification Type' },
      { key: 'user_pan_no', label: 'PAN No' },
      { key: 'user_mobile_number', label: 'Mobile', icon: Phone },
      { key: 'whats_app', label: 'WhatsApp', icon: Phone },
      { key: 'email', label: 'Email', icon: Mail },
      { key: 'donate_blood', label: 'Donate Blood', icon: Heart },
    ],
  },
  {
    title: 'Family & Spouse',
    icon: Heart,
    fields: [
      { key: 'married', label: 'Married' },
      { key: 'father_name', label: 'Father Name' },
      { key: 'father_dob', label: 'Father DOB', icon: Calendar },
      { key: 'father_mobile', label: 'Father Mobile', icon: Phone },
      { key: 'spouse_name', label: 'Spouse Name' },
      { key: 'spouse_mobile', label: 'Spouse Mobile', icon: Phone },
      { key: 'spouse_dob', label: 'Spouse DOB', icon: Calendar },
      { key: 'spouse_blood_group', label: 'Spouse Blood Group', icon: Heart },
      { key: 'spouse_qualification', label: 'Spouse Qualification' },
    ],
  },
  {
    title: 'Contact Details',
    icon: Home,
    fields: [
      { key: 'residential_add', label: 'Residential Address', icon: MapPin },
      { key: 'residential_landmark', label: 'Residential Landmark' },
      { key: 'residential_city', label: 'Residential City' },
      { key: 'residential_pin', label: 'Residential Pincode' },
      { key: 'user_resident_to_bang_since', label: 'Resident in Bangalore Since' },
      { key: 'office_add', label: 'Office Address', icon: MapPin },
      { key: 'office_landmark', label: 'Office Landmark' },
      { key: 'office_city', label: 'Office City' },
      { key: 'office_pin', label: 'Office Pincode' },
      { key: 'office_phone', label: 'Office Phone', icon: Phone },
      { key: 'mailaddress', label: 'Mail Address' },
    ],
  },
  {
    title: 'Membership & Introduction',
    icon: FileText,
    fields: [
      { key: 'user_mid', label: 'MID' },
      { key: 'member_type', label: 'Member Type' },
      { key: 'status', label: 'Status' },
      { key: 'validity', label: 'Validity' },
      { key: 'priceaga', label: 'Amount' },
      { key: 'amount_num', label: 'Amount Number' },
      { key: 'appli_amoumode', label: 'Application Mode' },
      { key: 'user_paystatus', label: 'Payment Status' },
      { key: 'customer_status', label: 'Customer Status' },
      { key: 'verify_by', label: 'Verified By' },
      { key: 'verify_status', label: 'Verify Status' },
      { key: 'verfied_datatime', label: 'Verified Date Time', icon: Calendar },
      { key: 'reg_date', label: 'Registration Date', icon: Calendar },
      { key: 'profile_update', label: 'Profile Update' },
      { key: 'no_of_family', label: 'Number of Family' },
      { key: 'f_motherorga', label: 'Member of Other Organizations' },
      { key: 'org_name', label: 'Organization Name' },
      { key: 'org_type', label: 'Organization Type' },
      { key: 'org_product', label: 'Organization Product' },
      { key: 'f_mintroby', label: 'Introduced By' },
      { key: 'f_mmemno', label: 'Introducer MID' },
      { key: 'f_mintrophone', label: 'Introducer Phone', icon: Phone },
      { key: 'f_mintroadd', label: 'Introducer Address' },
      { key: 'f_mfilldate', label: 'Form Fill Date', icon: Calendar },
      { key: 'f_mannidate', label: 'Anniversary Date', icon: Calendar },
      { key: 'reregis', label: 'Re-registration' },
      { key: 'user_type', label: 'User Type' },
      { key: 'update_date', label: 'Update Date', icon: Calendar },
    ],
  },
]

function hasValue(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return false
    // MySQL zero dates (`0000-00-00 00:00:00`) mean "no date" in the API.
    if (/^0000-00-00/.test(text)) return false
    return true
  }
  return true
}

function humanizeKey(key: string): string {
  return key
    .split('_')
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase()
      if (lower === 'dob') return 'DOB'
      if (lower === 'mid') return 'MID'
      if (lower === 'pan') return 'PAN'
      if (lower === 'id') return 'ID'
      return part.charAt(0).toUpperCase() + part.slice(1)
    })
    .join(' ')
}

function displayValue(key: string, value: unknown): string {
  const text = String(value)
  if (/(_dob|dob$|_date|date$|_datatime|validity$)/i.test(key)) {
    return formatDate(text)
  }
  return text
}

const NON_IMAGE_EXTENSION = /\.(pdf|docx?|xlsx?|pptx?|zip|rar|7z)$/i

function fileUrlFromApi(
  imageUrls: CrmMemberView['imageUrls'],
  imageFor: string,
  filename: string | null | undefined,
  fallbackBase: string,
): string | undefined {
  const trimmed = filename?.trim()
  if (!trimmed) return undefined
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const entry = imageUrls?.find(
    (item) => item.image_for.toLowerCase() === imageFor.toLowerCase(),
  )
  const rawBase = entry?.image_url || fallbackBase
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`
  return `${base}${encodeURIComponent(trimmed)}`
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

function DocumentCard({
  url,
  fileName,
  identification,
}: {
  url?: string
  fileName?: string
  identification?: string
}) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [url])

  if (!url) return null
  const isFile = NON_IMAGE_EXTENSION.test(fileName ?? url)

  return (
    <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft">
      <h2 className="flex items-center gap-2 text-sm font-bold text-brand-900">
        <FileText className="size-4" /> ID Proof Document
      </h2>
      <p className="mt-1 text-xs text-stone-500">{identification || ''}</p>
      {isFile || failed ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex items-center gap-2.5 rounded-xl border border-black/[0.06] bg-[#faf9f7] px-3 py-2.5 text-sm font-semibold text-brand-800 transition hover:border-brand-300"
        >
          <FileText className="size-4 shrink-0" />
          <span className="min-w-0 truncate">
            {failed && !isFile ? 'Document unavailable' : 'Open document'}
          </span>
        </a>
      ) : (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 block overflow-hidden rounded-xl border border-black/[0.06] bg-stone-100"
        >
          <img
            src={url}
            alt="ID proof"
            className="h-32 w-full object-cover"
            onError={() => setFailed(true)}
          />
        </a>
      )}
    </div>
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
  return (
    <div className="flex items-start gap-3 rounded-xl border border-black/[0.05] bg-[#faf9f7] px-3.5 py-3">
      {Icon ? <Icon className="mt-0.5 size-4 shrink-0 text-brand-600" /> : null}
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">{label}</p>
        <p className="mt-0.5 break-words text-sm font-semibold text-stone-900">{value}</p>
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

export function MemberViewPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as { from?: string } | null
  const from = state?.from ?? ROUTES.crmNewRegistrations
  const superAdmin = isCrmSuperAdmin(getCrmSession())
  const canAssignMid = superAdmin || from === ROUTES.crmPendingMid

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
  const memberRecord = member as Record<string, unknown>
  const family: CrmFamilyMember[] = data.family ?? []
  const image =
    resolveApiImageUrl(data.imageUrls, 'Member', member.agrawal_image) ??
    apiAssetUrl(API_CONFIG.memberImagesUrl, member.agrawal_image)
  const noImageUrl = data.imageUrls?.find(
    (entry) => entry.image_for.toLowerCase() === 'no image',
  )?.image_url
  const docUrl = fileUrlFromApi(
    data.imageUrls,
    'Member Document',
    member.user_proof_doc,
    API_CONFIG.documentImagesUrl,
  )

  const shownKeys = new Set<string>()
  const sections = FIELD_GROUPS.map((group) => {
    const items = group.fields.filter((field) => {
      if (HIDDEN_FIELDS.has(field.key) || shownKeys.has(field.key)) return false
      if (!hasValue(memberRecord[field.key])) return false
      shownKeys.add(field.key)
      return true
    })
    return { ...group, items }
  }).filter((group) => group.items.length > 0)

  const otherItems = Object.keys(memberRecord)
    .filter(
      (key) => !HIDDEN_FIELDS.has(key) && !shownKeys.has(key) && hasValue(memberRecord[key]),
    )
    .map((key) => ({ key, label: humanizeKey(key) }))

  const familyColumns = family.length > 0 ? Object.keys(family[0]) : []

  return (
    <div>
      <CrmPageHeader
        title={member.name || 'Member Profile'}
        description={`Membership ID: ${member.user_mid || 'Pending'}`}
        backTo={from}
        backLabel="Back to list"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="size-3.5" /> Back
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(buildRoutePath(ROUTES.crmMemberEdit, { id }), { state: { from } })}
            >
              <Pencil className="size-3.5" /> Edit
            </Button>
            {canAssignMid ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(buildRoutePath(ROUTES.crmAssignMid, { id }), { state: { from } })}
              >
                <KeyRound className="size-3.5" /> Assign MID
              </Button>
            ) : null}
            {superAdmin ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  navigate(buildRoutePath(ROUTES.crmMemberPrint, { id }), { state: { from } })
                }
              >
                <Printer className="size-3.5" /> Print
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 text-center shadow-soft">
            <div className="mx-auto size-28 overflow-hidden rounded-2xl border border-black/[0.06] bg-stone-100">
              <MemberPhoto
                src={image}
                fallbackSrc={noImageUrl}
                alt={member.name ?? 'Member'}
              />
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold text-stone-900">
              {member.name || '—'}
            </h2>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              <Badge tone="brand">MID: {member.user_mid || 'Pending'}</Badge>
              {member.member_type ? <Badge tone="gold">{String(member.member_type)}</Badge> : null}
            </div>
          </div>

          <DocumentCard
            url={docUrl}
            fileName={member.user_proof_doc}
            identification={member.user_proof_identification}
          />
        </aside>

        <div className="space-y-6">
          {sections.map((group) => (
            <SectionCard key={group.title} title={group.title} icon={group.icon}>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {group.items.map((field) => (
                  <InfoItem
                    key={field.key}
                    label={field.label}
                    icon={field.icon}
                    value={displayValue(field.key, memberRecord[field.key])}
                  />
                ))}
              </div>
            </SectionCard>
          ))}

          {otherItems.length > 0 ? (
            <SectionCard title="Other Details" icon={FileText}>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {otherItems.map((field) => (
                  <InfoItem
                    key={field.key}
                    label={field.label}
                    value={displayValue(field.key, memberRecord[field.key])}
                  />
                ))}
              </div>
            </SectionCard>
          ) : null}

          {family.length > 0 ? (
            <SectionCard title="Family Members" icon={Users}>
              <div className="space-y-3 sm:hidden">
                {family.map((item, index) => {
                  const row = item as Record<string, unknown>
                  const detailColumns = familyColumns.filter(
                    (column) => !['id', 'user_id', 'family_member_name'].includes(column),
                  )
                  return (
                    <article
                      key={item.id ?? index}
                      className="rounded-2xl border border-black/[0.06] bg-[#faf9f7] p-4"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                        #{index + 1}
                        {hasValue(row.family_member_relation)
                          ? ` • ${String(row.family_member_relation)}`
                          : ''}
                      </p>
                      <h3 className="mt-1 break-words font-display text-lg font-semibold text-stone-900">
                        {hasValue(row.family_member_name) ? String(row.family_member_name) : '—'}
                      </h3>
                      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs [&_dd]:min-w-0 [&_dd]:break-words">
                        {detailColumns.map((column) => (
                          <div key={column} className="min-w-0">
                            <dt className="font-bold uppercase tracking-wide text-stone-500">
                              {humanizeKey(column)}
                            </dt>
                            <dd className="mt-0.5 text-stone-900">
                              {hasValue(row[column]) ? String(row[column]) : '—'}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  )
                })}
              </div>
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-black/[0.06] text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                      {familyColumns.map((column) => (
                        <th key={column} className="px-3 py-2">
                          {humanizeKey(column)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {family.map((item, index) => (
                      <tr key={item.id ?? index} className="border-b border-black/[0.04] last:border-0">
                        {familyColumns.map((column) => (
                          <td key={column} className="px-3 py-2.5 text-stone-600">
                            {hasValue((item as Record<string, unknown>)[column])
                              ? String((item as Record<string, unknown>)[column])
                              : '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          ) : null}
        </div>
      </div>
    </div>
  )
}
