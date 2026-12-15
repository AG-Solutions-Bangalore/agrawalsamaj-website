import { Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function PageLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-brand-800">
        <Loader2 className="size-4 animate-spin" /> {label}
      </div>
      <div className="mt-6 animate-pulse space-y-4">
        <div className="h-28 rounded-2xl bg-cream-200" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-48 rounded-2xl bg-cream-200" />
          ))}
        </div>
      </div>
    </div>
  )
}

interface PageErrorProps {
  message?: string
  onRetry?: () => void
}

export function PageError({ message = 'We could not load this section.', onRetry }: PageErrorProps) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-20 text-center">
      <h2 className="font-display text-2xl font-bold text-brand-900">Something went wrong</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      {onRetry ? (
        <Button className="mt-5" onClick={onRetry}>
          <RefreshCw className="size-4" /> Try again
        </Button>
      ) : null}
    </div>
  )
}
