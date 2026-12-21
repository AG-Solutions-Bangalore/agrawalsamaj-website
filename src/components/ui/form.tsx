import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/utils'
import { GlassLayer } from './liquid-glass/glass-layer'
import { GlassInput } from './liquid-glass/glass-input'
import { GlassSelect, type GlassSelectOption } from './liquid-glass/glass-select'

/** The label of the Field around a control, so GlassSelect can name its trigger. */
const FieldLabelContext = createContext<string | undefined>(undefined)

interface FieldChildProps {
  id?: string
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
  /** Tighter spacing and smaller label for dense dialogs. */
  compact?: boolean
  children: ReactNode
}

export function Field({ label, hint, error, required, className, compact, children }: FieldProps) {
  const generatedId = useId()
  const errorId = useId()
  const childElement = isValidElement(children) ? (children as ReactElement<FieldChildProps>) : null
  const controlId = childElement?.props.id ?? generatedId
  const control =
    error && childElement
      ? cloneElement(childElement, {
          id: controlId,
          'aria-invalid': true,
          'aria-describedby': errorId,
          className: cn(childElement.props.className, 'field-invalid'),
        })
      : childElement
        ? cloneElement(childElement, { id: controlId })
        : children

  return (
    <FieldLabelContext.Provider value={label}>
      <div data-slot="field" className={cn('flex min-w-0 flex-col', compact ? 'gap-0.5' : 'gap-1.5', className)}>
        <label
          htmlFor={controlId}
          className={cn(
            'font-semibold uppercase text-ink-soft',
            compact ? 'text-[10px] leading-none tracking-[0.06em]' : 'text-xs font-bold tracking-[0.12em]',
          )}
        >
          {label}
          {required ? (
            <span className={compact ? 'ml-0.5 text-brand-600' : 'ml-1 text-brand-600'}>*</span>
          ) : null}
        </label>
        {control}
        {error ? (
          <span
            id={errorId}
            role="alert"
            className={cn('font-semibold text-red-600', compact ? 'text-[10px] leading-tight' : 'text-xs')}
          >
            {error}
          </span>
        ) : hint ? (
          <span className="text-xs text-muted">{hint}</span>
        ) : null}
      </div>
    </FieldLabelContext.Provider>
  )
}

const glassControlClass = 'w-full border border-brand-900/15 bg-white text-ink'

const fileControlClass =
  'w-full cursor-pointer rounded-2xl border border-dashed border-brand-900/20 bg-cream-50/70 px-3.5 py-3 text-xs text-ink-soft transition file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand-800 file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-cream-50 hover:border-brand-700/40 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30 disabled:cursor-not-allowed disabled:opacity-60'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  compact?: boolean
  /** Extra classes on the native input inside the glass shell. */
  inputClassName?: string
}

export function Input({
  className,
  inputClassName,
  onChange,
  value,
  defaultValue,
  type,
  disabled,
  compact,
  ...props
}: InputProps) {
  if (type === 'file') {
    return (
      <input
        type="file"
        disabled={disabled}
        className={cn(fileControlClass, className)}
        onChange={onChange}
        {...props}
      />
    )
  }

  return (
    <GlassInput
      {...props}
      type={type}
      disabled={disabled}
      size={compact ? 'sm' : 'lg'}
      material="tinted"
      optics={{ shadow: 0 }}
      clearLabel="Clear field"
      value={typeof value === 'string' ? value : undefined}
      defaultValue={typeof defaultValue === 'string' ? defaultValue : undefined}
      className={cn(glassControlClass, compact && 'rounded-lg', className)}
      inputClassName={inputClassName}
      onValueChange={(next) => {
        onChange?.({
          target: { value: next, name: props.name, id: props.id, type },
          currentTarget: { value: next, name: props.name, id: props.id, type },
        } as ChangeEvent<HTMLInputElement>)
      }}
    />
  )
}

interface SelectProps
  extends Omit<
    SelectHTMLAttributes<HTMLSelectElement>,
    'value' | 'defaultValue' | 'onChange' | 'children' | 'multiple' | 'size'
  > {
  value?: string
  defaultValue?: string
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void
  compact?: boolean
  children?: ReactNode
}

interface OptionElementProps {
  value?: string | number
  disabled?: boolean
  children?: ReactNode
}

function optionText(children: ReactNode): string {
  return Children.toArray(children)
    .map((part) => (typeof part === 'string' || typeof part === 'number' ? String(part) : ''))
    .join('')
}

/**
 * Keeps the native `<select>` call sites (`<option>` children, `value` + `onChange`) and renders
 * the Liquid Glass select underneath.
 */
export function Select({
  className,
  onChange,
  value,
  defaultValue,
  disabled,
  name,
  id,
  compact,
  children,
  ...props
}: SelectProps) {
  const fieldLabel = useContext(FieldLabelContext)
  const hostRef = useRef<HTMLDivElement>(null)
  const options: GlassSelectOption[] = []
  let placeholder: string | undefined

  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue
    const optionProps = child.props as OptionElementProps
    const optionValue = optionProps.value === undefined ? '' : String(optionProps.value)
    const label = optionText(optionProps.children)
    if (optionValue === '') {
      if (!placeholder) placeholder = label
      continue
    }
    options.push({ value: optionValue, label, disabled: optionProps.disabled })
  }

  const rawCurrent = value ?? defaultValue ?? ''
  const current = rawCurrent === '' ? null : rawCurrent
  const label = fieldLabel ?? props['aria-label'] ?? name ?? 'Select'

  // The trigger is rendered by the UI SDK select; mirror the native `id` onto it so
  // `document.getElementById(id)` focus helpers keep working for select fields.
  useEffect(() => {
    if (!id) return
    const trigger = hostRef.current?.querySelector<HTMLElement>('button')
    if (trigger && !trigger.id) trigger.id = id
  }, [id])

  return (
    <div ref={hostRef} className={cn('w-full', className)}>
      <GlassSelect
        label={<span className="sr-only">{label}</span>}
        options={options}
        value={current}
        onValueChange={(next) => {
          onChange?.({
            target: { value: next ?? '', name: name ?? '', id: id ?? '' },
            currentTarget: { value: next ?? '', name: name ?? '', id: id ?? '' },
          } as ChangeEvent<HTMLSelectElement>)
        }}
        placeholder={placeholder}
        disabled={disabled}
        name={name}
        compact={compact}
        className="w-full"
      />
    </div>
  )
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { compact?: boolean }

export function Textarea({ className, compact, ...props }: TextareaProps) {
  return (
    <div
      data-glass-host=""
      className={cn(
        'relative w-full',
        compact ? 'rounded-lg' : 'rounded-[28px]',
        glassControlClass,
        className,
      )}
    >
      <GlassLayer material="tinted" swell={false} optics={{ shadow: 0 }} />
      <textarea
        {...props}
        className={cn(
          'relative block w-full rounded-[inherit] bg-transparent font-medium text-ink outline-none placeholder:font-normal placeholder:text-ink/50 disabled:cursor-not-allowed disabled:opacity-50',
          compact
            ? 'min-h-11 resize-none px-3 py-1.5 text-[16px] leading-snug sm:text-xs'
            : 'min-h-28 resize-y px-5 py-3.5 text-base sm:text-sm',
        )}
      />
    </div>
  )
}
