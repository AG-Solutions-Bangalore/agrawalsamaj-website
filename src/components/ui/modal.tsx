import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** Tighter padding and header for dense forms. */
  compact?: boolean
}

export function Modal({ open, onClose, title, description, children, size = 'md', compact }: ModalProps) {
  useEffect(() => {
    if (!open) return
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' }

  return (
    <div
      className="ask-fade fixed inset-0 z-[70] flex items-end justify-center bg-brand-950/55 p-2 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-lenis-prevent
        className={cn(
          'max-h-[92vh] w-full touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain bg-white shadow-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          compact ? 'rounded-2xl' : 'rounded-3xl',
          widths[size],
        )}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div
          className={cn(
            'sticky top-0 z-10 flex items-start justify-between gap-4 bg-white',
            compact ? 'px-3.5 pb-2.5 pt-3.5 sm:px-4 sm:pt-4' : 'px-5 pb-4 pt-5 sm:px-6 sm:pt-6',
          )}
        >
          <div>
            <h2
              className={cn(
                'font-display font-semibold text-brand-900',
                compact ? 'text-lg leading-tight' : 'text-2xl',
              )}
            >
              {title}
            </h2>
            {description ? (
              <p className={cn('text-muted', compact ? 'mt-0.5 text-[11px] leading-snug' : 'mt-1 text-sm')}>
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className={cn(
              'grid shrink-0 place-items-center rounded-full bg-cream-100 text-ink-soft transition hover:bg-cream-200',
              compact ? 'size-8' : 'size-9',
            )}
          >
            <X className={compact ? 'size-3.5' : 'size-4'} />
          </button>
        </div>
        <div className={cn(compact ? 'px-3.5 pb-3.5 sm:px-4 sm:pb-4' : 'px-5 pb-5 sm:px-6 sm:pb-6')}>
          {children}
        </div>
      </div>
    </div>
  )
}
