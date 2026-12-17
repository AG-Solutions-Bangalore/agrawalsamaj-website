import { useEffect, useRef, useState } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { Button, Modal } from '@/components/ui'
import { validateOtp } from '@/lib/validation'

interface OtpDialogProps {
  open: boolean
  mobile: string
  onClose: () => void
  onResend: () => Promise<{ ok: boolean; message?: string }>
  /** Returns `null` when verification succeeded, otherwise an error message. */
  onVerify: (otp: string) => Promise<string | null>
}

const OTP_LENGTH = 4
const RESEND_SECONDS = 60

export function OtpDialog({ open, mobile, onClose, onResend, onVerify }: OtpDialogProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(''))
  const [timer, setTimer] = useState(RESEND_SECONDS)
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (!open) return
    setDigits(Array(OTP_LENGTH).fill(''))
    setTimer(RESEND_SECONDS)
    setError(null)
    setVerifying(false)
    const id = window.setTimeout(() => inputsRef.current[0]?.focus(), 60)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (!open) return
    const interval = window.setInterval(() => {
      setTimer((value) => (value <= 1 ? 0 : value - 1))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [open])

  function fillDigits(startIndex: number, rawDigits: string) {
    const cleaned = rawDigits.replace(/\D/g, '')
    if (!cleaned) return
    const next = [...digits]
    let cursor = startIndex
    for (const char of cleaned) {
      if (cursor >= OTP_LENGTH) break
      next[cursor] = char
      cursor += 1
    }
    setDigits(next)
    setError(null)
    const focusIndex = Math.min(cursor, OTP_LENGTH - 1)
    inputsRef.current[focusIndex]?.focus()
  }

  function handleChange(index: number, raw: string) {
    const cleaned = raw.replace(/\D/g, '')
    if (cleaned.length > 1) {
      // Autofill / bulk typing: spread the digits across the boxes.
      fillDigits(index, cleaned)
      return
    }
    const next = [...digits]
    next[index] = cleaned
    setDigits(next)
    setError(null)
    if (cleaned && index < OTP_LENGTH - 1) inputsRef.current[index + 1]?.focus()
  }

  function handlePaste(index: number, event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text')
    const cleaned = pasted.replace(/\D/g, '')
    if (!cleaned) return
    event.preventDefault()
    fillDigits(cleaned.length >= OTP_LENGTH ? 0 : index, cleaned)
  }

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      void handleVerify()
      return
    }
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputsRef.current[index + 1]?.focus()
  }

  async function handleResend() {
    if (timer > 0 || resending) return
    setResending(true)
    setError(null)
    try {
      const result = await onResend()
      if (result.ok) {
        setDigits(Array(OTP_LENGTH).fill(''))
        setTimer(RESEND_SECONDS)
        inputsRef.current[0]?.focus()
      } else {
        setError(result.message ?? 'Failed to resend OTP')
      }
    } finally {
      setResending(false)
    }
  }

  async function handleVerify() {
    const otp = digits.join('')
    const otpError = validateOtp(otp, { length: OTP_LENGTH })
    if (otpError) {
      setError(otpError)
      return
    }
    setVerifying(true)
    setError(null)
    try {
      const message = await onVerify(otp)
      if (message) setError(message)
    } finally {
      setVerifying(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!verifying) onClose()
      }}
      title="Verify OTP"
      description={`Enter the 4-digit code sent to ${mobile}`}
      size="sm"
    >
      <div className="flex justify-center gap-3 py-3">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputsRef.current[index] = element
            }}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            aria-label={`OTP digit ${index + 1}`}
            value={digit}
            onChange={(event) => handleChange(index, event.target.value)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => handleKeyDown(index, event)}
            className="size-12 rounded-xl border-2 border-brand-900/15 bg-white text-center text-2xl font-bold text-brand-900 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30 sm:size-14"
          />
        ))}
      </div>

      {error ? (
        <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-700">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={handleResend}
          disabled={timer > 0 || resending || verifying}
        >
          {resending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <RefreshCw className="size-3.5" />
          )}
          {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
        </Button>
        <Button size="sm" onClick={handleVerify} disabled={verifying}>
          {verifying ? <Loader2 className="size-3.5 animate-spin" /> : null}
          {verifying ? 'Verifying...' : 'Verify & Register'}
        </Button>
      </div>
    </Modal>
  )
}
