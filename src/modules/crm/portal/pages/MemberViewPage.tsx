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

function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value?: string | number | null
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-black/[0.05] bg-[#faf9f7] px-3.5 py-3">
      {Icon ? <Icon className="mt-0.5 size-4 shrink-0 text-brand-600" /> : null}
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">{label}</p>
        <p className="mt-0.5 break-words text-sm font-semibold text-stone-900">
          {value === null || value === undefined || value === '' ? '—' : value}
        </p>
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
  icon: React.ComponentType<{ className?: string }>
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

function dateValue(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined
  return formatDate(value)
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
  const family: CrmFamilyMember[] = data.family ?? []
  const image = apiAssetUrl(API_CONFIG.memberImagesUrl, member.agrawal_image)
  const doc = apiAssetUrl(API_CONFIG.documentImagesUrl, member.user_proof_doc)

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
              {image ? (
                <img src={image} alt={member.name ?? 'Member'} className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center text-xs font-semibold text-stone-500">
                  No photo
                </span>
              )}
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold text-stone-900">
              {member.name || '—'}
            </h2>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              <Badge tone="brand">MID: {member.user_mid || 'Pending'}</Badge>
              {member.member_type ? <Badge tone="gold">{String(member.member_type)}</Badge> : null}
            </div>
          </div>

          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-sm font-bold text-brand-900">
              <FileText className="size-4" /> ID Proof Document
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {member.user_proof_identification || 'Not specified'}
            </p>
            {doc ? (
              <a
                href={doc}
                target="_blank"
                rel="noreferrer"
                className="mt-3 block overflow-hidden rounded-xl border border-black/[0.06] bg-stone-100"
              >
                <img src={doc} alt="ID proof" className="h-32 w-full object-cover" />
              </a>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-brand-900/15 px-3 py-6 text-center text-xs text-stone-500">
                No document uploaded
              </p>
            )}
          </div>
        </aside>

        <div className="space-y-6">
          <SectionCard title="Personal Details" icon={Users}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem label="Full Name" value={member.name} />
              <InfoItem label="Gender" value={member.user_gender} />
              <InfoItem label="Gotra" value={member.gotra} />
              <InfoItem label="State" value={member.state} />
              <InfoItem label="Date of Birth" value={dateValue(member.user_dob)} icon={Calendar} />
              <InfoItem label="Blood Group" value={member.user_blood} icon={Heart} />
              <InfoItem label="Qualification" value={member.user_qualification} />
              <InfoItem label="Native Place" value={member.native_place} icon={MapPin} />
              <InfoItem label="Identification Type" value={member.user_proof_identification} />
              <InfoItem label="PAN No" value={member.user_pan_no} />
              <InfoItem label="Mobile" value={member.user_mobile_number} icon={Phone} />
              <InfoItem label="WhatsApp" value={member.whats_app} icon={Phone} />
              <InfoItem label="Email" value={member.email} icon={Mail} />
            </div>
          </SectionCard>

          <SectionCard title="Family & Spouse" icon={Heart}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem label="Married" value={member.married} />
              <InfoItem label="Father Name" value={member.father_name} />
              <InfoItem label="Father DOB" value={dateValue(member.father_dob)} />
              <InfoItem label="Father Mobile" value={member.father_mobile} />
              {member.married === 'Yes' ? (
                <>
                  <InfoItem label="Anniversary Date" value={dateValue(member.anniversary_date)} />
                  <InfoItem label="Spouse Name" value={member.spouse_name} />
                  <InfoItem label="Spouse Mobile" value={member.spouse_mobile} />
                  <InfoItem label="Spouse DOB" value={dateValue(member.spouse_dob)} />
                  <InfoItem label="Spouse Blood Group" value={member.spouse_blood_group} />
                  <InfoItem label="Spouse Qualification" value={member.spouse_qualification} />
                </>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard title="Contact Details" icon={Home}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem label="Residential Address" value={member.residential_add} icon={MapPin} />
              <InfoItem label="Residential Landmark" value={member.residential_landmark} />
              <InfoItem label="Residential City" value={member.residential_city} />
              <InfoItem label="Residential Pincode" value={member.residential_pin} />
              <InfoItem label="Resident in Bangalore Since" value={member.user_resident_to_bang_since} />
              <InfoItem label="Office Address" value={member.office_add} icon={MapPin} />
              <InfoItem label="Office Landmark" value={member.office_landmark} />
              <InfoItem label="Office City" value={member.office_city} />
              <InfoItem label="Office Pincode" value={member.office_pin} />
              <InfoItem label="Office Phone" value={member.office_phone} />
              <InfoItem label="Mail Address" value={member.mailaddress} />
              <InfoItem label="Donate Blood" value={member.donate_blood} />
            </div>
          </SectionCard>

          <SectionCard title="Community & Introduction" icon={Users}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem label="Other Organizations" value={member.f_motherorga} />
              {member.f_motherorga === 'Yes' ? (
                <>
                  <InfoItem label="Organization Name" value={member.org_name} />
                  <InfoItem label="Organization Type" value={member.org_type} />
                  <InfoItem label="Main Product / Service" value={member.org_product} />
                </>
              ) : null}
              <InfoItem label="Introduced By" value={member.f_mintroby} />
              <InfoItem label="Introducer MID" value={member.f_mmemno} />
              <InfoItem label="Introducer Phone" value={member.f_mintrophone} />
              <InfoItem label="Introducer Address" value={member.f_mintroadd} />
            </div>
          </SectionCard>

          <SectionCard title="Family Members" icon={Users}>
            {family.length === 0 ? (
              <p className="rounded-xl border border-dashed border-brand-900/15 px-4 py-8 text-center text-sm text-stone-500">
                No family members added.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-black/[0.06] text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Relation</th>
                      <th className="px-3 py-2">Gender</th>
                      <th className="px-3 py-2">DOB</th>
                      <th className="px-3 py-2">Qualification</th>
                      <th className="px-3 py-2">Occupation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {family.map((item, index) => (
                      <tr key={item.id ?? index} className="border-b border-black/[0.04] last:border-0">
                        <td className="px-3 py-2.5 font-semibold text-stone-900">{item.family_member_name || '—'}</td>
                        <td className="px-3 py-2.5 text-stone-600">{item.family_member_relation || '—'}</td>
                        <td className="px-3 py-2.5 text-stone-600">{item.family_member_gender || '—'}</td>
                        <td className="px-3 py-2.5 text-stone-600">
                          {item.family_member_dob ? formatDate(String(item.family_member_dob)) : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-stone-600">{item.family_member_qualification || '—'}</td>
                        <td className="px-3 py-2.5 text-stone-600">{item.family_member_occupation || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
