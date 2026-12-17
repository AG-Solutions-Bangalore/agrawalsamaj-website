import { FileText } from 'lucide-react'
import { PageHero } from '@/components/common'
import { ButtonLink } from '@/components/ui'
import { ORGANIZATION } from '@/constants'
import { RegisterForm } from '../components/RegisterForm'

export function MembershipPage() {
  return (
    <>
      <PageHero
        eyebrow="Online Membership"
        title="Become a Member"
        description={`Register for Life or Patron Life membership of ${ORGANIZATION.name}. Fill in your details, verify your mobile number with an OTP, and submit your application online.`}
      />

      <div className="ask-page-bg py-10 sm:py-12">
        <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-gold-500/25 bg-cream-100/70 p-5 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
            <p className="leading-relaxed">
              Fields marked <span className="font-bold text-brand-700">*</span> are required. Keep
              your ID proof and a recent profile photo ready to upload. Prefer applying offline? Use
              the printed membership form, or contact the office at {ORGANIZATION.mobile}.
            </p>
            <ButtonLink
              to={ORGANIZATION.membershipFormPath}
              target="_blank"
              rel="noreferrer"
              variant="outline"
              size="sm"
              className="shrink-0"
            >
              <FileText className="size-3.5" /> Membership form (PDF)
            </ButtonLink>
          </div>

          <RegisterForm />
        </div>
      </div>
    </>
  )
}
