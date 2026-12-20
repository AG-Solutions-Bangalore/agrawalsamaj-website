import { cn } from '@/lib/utils'

interface SkeletonBlockProps {
  className?: string
}

/** Base pulsing placeholder block used by every CRM skeleton loader. */
export function SkeletonBlock({ className }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-lg bg-black/[0.07]', className)}
    />
  )
}
