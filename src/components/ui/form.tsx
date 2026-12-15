import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/utils'

const controlStyle =
  'w-full rounded-xl border border-brand-900/15 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30 disabled:cursor-not-allowed disabled:bg-cream-100'

interface FieldProps {
  label: string
  hint?: string
  required?: boolean
  className?: string
  children: ReactNode
}

export function Field({ label, hint, required, className, children }: FieldProps) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-soft">
        {label}
        {required ? <span className="ml-1 text-brand-600">*</span> : null}
      </span>
      {children}
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  )
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlStyle, className)} {...props} />
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(controlStyle, 'min-h-24 resize-y', className)} {...props} />
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(controlStyle, 'appearance-none pr-8', className)} {...props} />
}
