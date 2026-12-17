import {
  cloneElement,
  isValidElement,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/utils'

const controlStyle =
  'w-full rounded-xl border border-brand-900/15 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30 disabled:cursor-not-allowed disabled:bg-cream-100'

interface FieldChildProps {
  className?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
}

interface FieldProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  className?: string
  children: ReactNode
}

export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const errorId = useId()
  const childElement = isValidElement(children) ? (children as ReactElement<FieldChildProps>) : null
  const control =
    error && childElement
      ? cloneElement(childElement, {
          'aria-invalid': true,
          'aria-describedby': errorId,
          className: cn(childElement.props.className, 'field-invalid'),
        })
      : children

  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-soft">
        {label}
        {required ? <span className="ml-1 text-brand-600">*</span> : null}
      </span>
      {control}
      {error ? (
        <span id={errorId} role="alert" className="text-xs font-semibold text-red-600">
          {error}
        </span>
      ) : hint ? (
        <span className="text-xs text-muted">{hint}</span>
      ) : null}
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
