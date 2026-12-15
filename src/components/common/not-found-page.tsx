import { Compass } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { ROUTES } from '@/constants'

export function NotFoundPage() {
  return (
    <section className="ask-page-bg flex min-h-[65vh] items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-brand-100 text-brand-700">
          <Compass className="size-7" />
        </div>
        <p className="mt-5 font-display text-6xl font-bold text-brand-900">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-brand-900">This page could not be found</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The page may have been moved or the link is incomplete. Explore our website or return to the CRM workspace.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink to={ROUTES.home}>Back to Home</ButtonLink>
          <ButtonLink to={ROUTES.crm} variant="outline">
            Open CRM
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
