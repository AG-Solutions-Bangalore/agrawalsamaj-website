import type { ComponentType } from 'react'
import { AlertTriangle, Bell, CheckCircle2, Info, Loader2, X, XCircle } from 'lucide-react'
import {
  GlassToast,
  GlassToastClose,
  GlassToastDescription,
  GlassToastTitle,
  GlassToaster,
  type GlassToastData,
} from './liquid-glass/glass-toast'

type ToastTone = 'success' | 'error' | 'warning' | 'info' | 'loading' | 'default'

interface ToneStyle {
  icon: ComponentType<{ className?: string; strokeWidth?: number }>
  chip: string
  bar: string
}

const TONES: Record<ToastTone, ToneStyle> = {
  success: {
    icon: CheckCircle2,
    chip: 'bg-emerald-500/15 text-emerald-700 ring-emerald-600/25',
    bar: 'from-emerald-400 to-emerald-600',
  },
  error: {
    icon: XCircle,
    chip: 'bg-red-500/15 text-red-700 ring-red-600/25',
    bar: 'from-red-400 to-red-600',
  },
  warning: {
    icon: AlertTriangle,
    chip: 'bg-amber-500/15 text-amber-700 ring-amber-600/25',
    bar: 'from-amber-400 to-amber-600',
  },
  info: {
    icon: Info,
    chip: 'bg-sky-500/15 text-sky-700 ring-sky-600/25',
    bar: 'from-sky-400 to-sky-600',
  },
  loading: {
    icon: Loader2,
    chip: 'bg-brand-500/15 text-brand-700 ring-brand-600/25',
    bar: 'from-brand-400 to-brand-600',
  },
  default: {
    icon: Bell,
    chip: 'bg-brand-500/15 text-brand-700 ring-brand-600/25',
    bar: 'from-brand-400 to-brand-600',
  },
}

function NotificationToast({ toast }: { toast: GlassToastData }) {
  const type = (String(toast.type ?? 'default') as ToastTone) in TONES
    ? (String(toast.type ?? 'default') as ToastTone)
    : 'default'
  const tone = TONES[type]
  const Icon = tone.icon
  const spinning = type === 'loading'

  return (
    <GlassToast icon={null} className="!rounded-[22px]">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-2xl ring-1 ring-inset ${tone.chip}`}
        aria-hidden="true"
      >
        <Icon className={`size-5 ${spinning ? 'animate-spin' : ''}`} strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1 py-0.5">
        <GlassToastTitle className="text-[14px] font-bold tracking-[-0.01em]" />
        <GlassToastDescription className="mt-0.5 text-[12.5px] leading-snug opacity-70" />
      </div>
      <GlassToastClose
        aria-label="Dismiss notification"
        className="mr-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-black/5 p-0! text-current/70 opacity-100 transition hover:bg-black/10 hover:text-current"
      >
        <X className="size-3.5" strokeWidth={2.5} />
      </GlassToastClose>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-5 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r ${tone.bar} opacity-75`}
      />
    </GlassToast>
  )
}

/** App-wide Liquid Glass notification stack. Mount once near the root. */
export function AppToaster() {
  return (
    <GlassToaster
      title="Notifications"
      labels={{ less: 'Show less', clear: 'Clear all' }}
      aria-label="Notifications"
      offset={20}
    >
      {(toast) => <NotificationToast toast={toast} />}
    </GlassToaster>
  )
}
