import { useState } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { ArrowRight, KeyRound, Loader2, Smartphone } from 'lucide-react'
import { Logo } from '@/components/common'
import { Button, Card, Field, Input } from '@/components/ui'
import { ORGANIZATION, ROUTES } from '@/constants'
import { ApiError } from '@/lib/http-client'
import { isTenDigitNumber, validateOtp } from '@/lib/validation'
import {
  checkRegisteredMobile,
  crmLogin,
  getCrmSession,
} from '../api/crm.api'

export function LoginPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile')
  const [username, setUsername] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (getCrmSession()) {
    return <Navigate to={ROUTES.crm} replace />
  }

  function handleMobileInput(value: string) {
    if (/^\d*$/.test(value)) {
      setUsername(value)
      setError(null)
    }
  }

  async function handleCheckMobile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!username) {
      setError('Please enter mobile number')
      return
    }
    if (!isTenDigitNumber(username)) {
      setError('Please enter a valid 10-digit mobile number')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await checkRegisteredMobile(username)
      setStep('otp')
      setOtp('')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'An error occurred. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const otpError = validateOtp(otp, {
      length: 4,
      requiredMessage: 'Please enter OTP',
    })
    if (otpError) {
      setError(otpError)
      return
    }
    setLoading(true)
    setError(null)
    try {
      await crmLogin(username, otp)
      navigate(ROUTES.crm, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-cream-100 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-brand-950 p-12 text-cream-50 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <div className="absolute -right-24 -top-24 size-96 rounded-full border border-gold-400/25" />
          <div className="absolute -right-10 -top-10 size-64 rounded-full border border-gold-400/20" />
          <div className="absolute -bottom-28 -left-16 size-80 rounded-full bg-gold-500/10 blur-3xl" />
        </div>
        <div className="relative">
          <Logo tone="light" to={ROUTES.home} />
        </div>
        <div className="relative max-w-lg">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-300">
            Member Portal
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight">
            {ORGANIZATION.shortName} CRM
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-cream-100/75">
            Manage memberships, track new registrations, assign Membership IDs and update your
            family details from one place.
          </p>
        </div>
        <p className="relative text-xs text-cream-100/50">
          {ORGANIZATION.name}
        </p>
      </div>

      {/* Login form */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Logo compact to={ROUTES.home} />
          </div>
          <Card className="p-6 shadow-card sm:p-8">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-800">
              {step === 'mobile' ? (
                <Smartphone className="size-5" />
              ) : (
                <KeyRound className="size-5" />
              )}
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-brand-900">
              {step === 'mobile' ? 'Member Login' : 'Verify OTP'}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              {step === 'mobile'
                ? 'If you are already a member, log in with your registered mobile number.'
                : `Enter the OTP sent to ${username}.`}
            </p>

            {step === 'mobile' ? (
              <form onSubmit={handleCheckMobile} noValidate className="mt-6 space-y-5">
                <Field label="Mobile Number" required>
                  <Input
                    id="username"
                    name="username"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={username}
                    onChange={(event) => handleMobileInput(event.target.value)}
                    autoFocus
                  />
                </Field>
                {error ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
                  >
                    {error}
                  </p>
                ) : null}
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ArrowRight className="size-4" />
                  )}
                  {loading ? 'Checking...' : 'Send OTP'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleLogin} noValidate className="mt-6 space-y-5">
                <Field label="OTP" required>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(event) => {
                      const value = event.target.value.replace(/\D/g, '')
                      setOtp(value)
                      setError(null)
                    }}
                    autoFocus
                  />
                </Field>
                {error ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
                  >
                    {error}
                  </p>
                ) : null}
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? <Loader2 className="size-4 animate-spin" /> : null}
                  {loading ? 'Verifying...' : 'Login'}
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('mobile')
                    setOtp('')
                    setError(null)
                  }}
                  className="w-full text-center text-xs font-semibold text-brand-700 hover:text-brand-900"
                >
                  Change mobile number
                </button>
              </form>
            )}
          </Card>

          <div className="mt-5 flex flex-col items-center gap-1 text-center text-xs text-ink-soft">
            <p>
              Not registered yet?{' '}
              <Link
                to={ROUTES.membership}
                className="font-bold text-brand-700 hover:text-brand-900"
              >
                Apply for membership
              </Link>
            </p>
            <Link to={ROUTES.home} className="font-semibold text-muted hover:text-brand-800">
              Back to website
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
