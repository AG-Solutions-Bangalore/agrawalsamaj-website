import { useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, FileText, Loader2, Printer } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, Card } from '@/components/ui'
import { API_CONFIG, ORGANIZATION, ROUTES } from '@/constants'
import { resolveApiImageUrl } from '@/lib/http-client'
import { formatDate, parseDate } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import {
  fetchCrmMemberView,
  getCrmSession,
  isCrmSuperAdmin,
} from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmDetailSkeleton } from '../components/skeletons'
import { apiAssetUrl } from '../components/useFilePreview'
import type { CrmMember, CrmMemberView } from '../types'

function printDate(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return 'N/A'
  if (!parseDate(value)) return 'N/A'
  return formatDate(value)
}

function PrintSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-1">
      <h2 className="mb-1 w-full border-b-2 border-purple-100 pb-1 text-[1.1rem] font-bold uppercase tracking-wider text-purple-700">
        {title}
      </h2>
      <div className="mb-4 rounded-lg border-2 border-dashed border-green-600/30 bg-green-50/10 p-4">
        {children}
      </div>
    </div>
  )
}

function LabelValue({
  label,
  value,
  labelWidth = 'w-32',
}: {
  label: string
  value?: string | number | null
  labelWidth?: string
}) {
  const shown = value === null || value === undefined || value === '' ? 'N/A' : value
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span className={`${labelWidth} font-semibold text-slate-700`}>{label}</span>
      <span className="hidden sm:inline">:</span>
      <span className="break-words text-slate-900">{shown}</span>
    </div>
  )
}

export function MemberPrintPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const state = location.state as { from?: string } | null
  const backTo = state?.from ?? ROUTES.crmNewRegistrations
  const printRef = useRef<HTMLDivElement | null>(null)
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const superAdmin = isCrmSuperAdmin(getCrmSession())

  const { data, error, reload } = useLoader<CrmMemberView>(
    () => fetchCrmMemberView(id),
    id,
  )

  if (!superAdmin) {
    return (
      <div>
        <CrmPageHeader title="Member Profile" backTo={backTo} backLabel="Back" />
        <Card className="p-6 text-sm text-stone-600 shadow-soft">
          Only a super admin can print member profiles.
        </Card>
      </div>
    )
  }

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
  const profileImage =
    resolveApiImageUrl(data.imageUrls, 'Member', member.agrawal_image) ??
    apiAssetUrl(API_CONFIG.memberImagesUrl, member.agrawal_image)
  const noImageUrl = data.imageUrls?.find(
    (entry) => entry.image_for.toLowerCase() === 'no image',
  )?.image_url

  async function handleSavePdf() {
    const input = printRef.current
    if (!input) return
    setGeneratingPdf(true)
    setPdfError(null)
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf'),
      ])
      const canvas = await html2canvas(input, {
        scale: 2.5,
        useCORS: true,
        allowTaint: false,
        logging: false,
        imageTimeout: 8000,
        backgroundColor: '#ffffff',
        onError: () => {
          // A cross-origin photo without CORS headers is skipped instead of failing the export.
        },
      })
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pageWidth = 210
      const pageHeight = 297
      const margin = 5
      const contentWidth = pageWidth - 2 * margin
      const imgData = canvas.toDataURL('image/png')
      const imgHeight = (canvas.height * contentWidth) / canvas.width
      let position = 0
      while (position < imgHeight) {
        if (position > 0) pdf.addPage()
        pdf.addImage(
          imgData,
          'PNG',
          margin,
          -position + margin,
          contentWidth,
          imgHeight,
          '',
          'FAST',
        )
        position += pageHeight - 2 * margin
      }
      const safeName = String(member.name || 'member')
        .replace(/[\\/:*?"<>|]+/g, ' ')
        .trim()
      // Reference `MemberPrint.jsx` saves `${profile.name || "member"}.pdf` (no MID/id suffix).
      pdf.save(`${safeName || 'member'}.pdf`)
    } catch (err) {
      console.error('Member PDF export failed:', err)
      setPdfError('Could not generate the PDF. Please try again.')
    } finally {
      setGeneratingPdf(false)
    }
  }

  const headerImage = member.member_type === 'L' ? '/img/lheader.png' : '/img/pheader.png'

  const hasResidence = Boolean(
    member.residential_add ||
      member.residential_landmark ||
      member.residential_city ||
      member.residential_pin,
  )
  const hasOffice = Boolean(
    member.office_add ||
      member.office_landmark ||
      member.office_city ||
      member.office_pin,
  )

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <CrmPageHeader
          title="Member Profile"
          description="View member details or export to PDF."
          backTo={backTo}
          backLabel="Back to list"
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="size-3.5" /> Print
              </Button>
              <Button size="sm" onClick={handleSavePdf} disabled={generatingPdf}>
                {generatingPdf ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <FileText className="size-3.5" />
                )}
                {generatingPdf ? 'Generating...' : 'Download PDF'}
              </Button>
            </>
          }
        />
        {pdfError ? (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          >
            {pdfError}
          </p>
        ) : null}
        <div className="mb-4 print:hidden">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <ArrowLeft className="size-3.5" /> Back
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden print:border-0 print:shadow-none">
        <div className="p-4 md:p-8 print:p-0">
          <div
            ref={printRef}
            className="print-container flex w-full flex-col bg-white p-0 text-sm text-slate-900"
          >
            {/* Header */}
            <div className="flex flex-col items-center pt-0">
              <img src={headerImage} alt="Samaj header" className="header-image mb-2 h-auto w-full" />
              <hr className="mb-4 w-full border-black" />
            </div>

            {/* Personal Information */}
            <div className="p-1">
              <h2 className="mb-1 w-full border-b-2 border-purple-100 pb-1 text-[1.1rem] font-bold uppercase tracking-wider text-purple-700">
                Person Information
              </h2>
              <div className="personal-info-box relative mb-4 rounded-lg border-2 border-dashed border-green-600/30 bg-green-50/10 p-4">
                <div className="absolute right-4 top-4">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="profile-image h-40 w-32 rounded-lg border-4 border-white bg-slate-100 object-cover shadow-md print:h-28 print:w-24"
                      onError={(event) => {
                        const img = event.currentTarget
                        if (noImageUrl && img.src !== noImageUrl) {
                          img.src = noImageUrl
                        } else {
                          img.style.display = 'none'
                        }
                      }}
                    />
                  ) : (
                    <div className="profile-image grid h-40 w-32 place-items-center rounded-lg border-4 border-white bg-slate-100 text-xs font-semibold text-slate-500 shadow-md print:h-28 print:w-24">
                      No Photo
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex flex-col gap-2 pr-36 sm:flex-row sm:items-center">
                    <span className="w-32 font-semibold text-slate-700">Name (Gotra)</span>
                    <span className="hidden sm:inline">:</span>
                    <span className="text-slate-900">
                      {member.name || 'N/A'} - {member.gotra || 'N/A'} (
                      {member.user_gender || 'N/A'})
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pr-36 md:grid-cols-2 print:grid-cols-2">
                    <LabelValue label="Date of Birth" value={printDate(member.user_dob)} />
                    <LabelValue label="Blood Group" value={member.user_blood} />
                  </div>
                  <div className="grid grid-cols-1 gap-3 pr-36 md:grid-cols-2 print:grid-cols-2">
                    <LabelValue label="Father Name" value={member.father_name} />
                    <LabelValue label="Qualification" value={member.user_qualification} />
                  </div>
                  <div className="grid grid-cols-1 gap-3 pr-36 md:grid-cols-2 print:grid-cols-2">
                    <LabelValue label="Native Place" value={member.native_place} />
                    <LabelValue label="Wedd. Date" value={printDate(member.f_mannidate)} />
                  </div>
                  <div className="grid grid-cols-1 gap-3 pr-36 md:grid-cols-2 print:grid-cols-2">
                    <LabelValue label="Spouse Name" value={member.spouse_name} />
                    <LabelValue label="Date of Birth" value={printDate(member.spouse_dob)} />
                  </div>
                  <div className="grid grid-cols-1 gap-3 pr-36 md:grid-cols-2 print:grid-cols-2">
                    <LabelValue label="Qualification" value={member.spouse_qualification} />
                    <LabelValue label="Blood Group" value={member.spouse_blood_group} />
                  </div>
                </div>
              </div>
            </div>

            {/* Residence Address */}
            <PrintSection title="Residence Address">
              <div className="leading-relaxed text-slate-900">
                {hasResidence ? (
                  <>
                    {[member.residential_add, member.residential_landmark].filter(Boolean).join(' ')}
                    {(member.residential_add || member.residential_landmark) &&
                    (member.residential_city || member.residential_pin) ? (
                      <br />
                    ) : null}
                    {member.residential_city || ''}
                    {member.residential_city && member.residential_pin ? ' - ' : ''}
                    {member.residential_pin || ''}
                  </>
                ) : (
                  'N/A'
                )}
              </div>
            </PrintSection>

            {/* Office Address */}
            <PrintSection title="Office Address">
              <div className="mb-3 leading-relaxed text-slate-900">
                {hasOffice ? (
                  <>
                    {[member.office_add, member.office_landmark].filter(Boolean).join(' ')}
                    {(member.office_add || member.office_landmark) &&
                    (member.office_city || member.office_pin) ? (
                      <br />
                    ) : null}
                    {member.office_city || ''}
                    {member.office_city && member.office_pin ? ' - ' : ''}
                    {member.office_pin || ''}
                  </>
                ) : (
                  'N/A'
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2">
                <LabelValue label="Contact No" value={member.office_phone} />
                <LabelValue label="Mailing Add." value={member.mailaddress} />
              </div>
            </PrintSection>

            {/* Contact Information */}
            <PrintSection title="Contact Information">
              <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2 print:grid-cols-2">
                <LabelValue
                  label="Mobile No"
                  value={member.user_mobile_number}
                  labelWidth="w-28"
                />
                <LabelValue label="Email Id" value={member.email} labelWidth="w-28" />
                <LabelValue label="Mobile No.2" value={member.whats_app} labelWidth="w-28" />
                <LabelValue
                  label="Mobile No.3"
                  value={member.f_mintrophone}
                  labelWidth="w-28"
                />
              </div>
            </PrintSection>

            {/* Intro Members */}
            <PrintSection title="Details of Mintro Members">
              <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-3 print:grid-cols-3">
                <LabelValue label="No." value={member.f_mmemno} labelWidth="w-auto" />
                <LabelValue label="Name" value={member.f_mintroby} labelWidth="w-auto" />
                <LabelValue label="Mobile" value={member.f_mintrophone} labelWidth="w-auto" />
              </div>
              <div className="flex items-start gap-2">
                <span className="min-w-[70px] font-semibold text-slate-700">Address</span>
                <span>:</span>
                <span className="text-slate-900">{member.f_mintroadd || 'N/A'}</span>
              </div>
            </PrintSection>

            <hr className="my-4 w-full border-black" />

            {/* Footer */}
            <div className="mb-8 grid grid-cols-3 gap-4 p-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Application Received</span>
                <span>:</span>
                <span className="text-slate-900">{member.priceaga || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="font-semibold text-slate-700">MID</span>
                <span>:</span>
                <span className="text-slate-900">{member.user_mid || ''}</span>
              </div>
              <div className="flex items-center justify-end gap-2">
                <span className="font-semibold text-slate-700">Ref.</span>
                <span>:</span>
                <span className="text-slate-900">{member.amount_num || 'N/A'}</span>
              </div>
            </div>

            {/* Secretary Signature */}
            <div className="mt-12 flex justify-end p-4">
              <div className="text-center">
                <div className="mb-1 text-slate-600">Secretary</div>
                <div className="font-bold text-slate-900">{ORGANIZATION.name}</div>
                <div className="text-slate-600">{ORGANIZATION.addressLocality}</div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
