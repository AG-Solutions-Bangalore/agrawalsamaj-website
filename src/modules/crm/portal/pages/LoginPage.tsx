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

const HIGHLIGHTS = ['Member records', 'MID assignment', 'Family details', 'Website content']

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
    <div className="crm-app grid min-h-screen text-stone-900 lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-[#1c1917] p-12 text-cream-50 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-28 -top-28 size-[28rem] rounded-full bg-brand-700/45 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute right-12 top-1/3 size-64 rounded-full border border-white/10" />
          <div className="absolute right-24 top-1/3 size-44 rounded-full border border-gold-400/20" />
        </div>
        <div className="relative">
          <Logo tone="light" to={ROUTES.home} />
        </div>
        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300">
            Member Portal
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-[-0.03em]">
            {ORGANIZATION.shortName} CRM
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Manage memberships, track new registrations, assign Membership IDs and update your
            family details from one place.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {HIGHLIGHTS.map((item) => (
              <span
                key={item}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/70"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-white/40">{ORGANIZATION.name}</p>
      </div>

      {/* Login form */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Logo compact to={ROUTES.home} />
          </div>
          <Card className="rounded-3xl border-black/[0.06] bg-white p-6 shadow-card sm:p-8">
            <span className="grid size-12 place-items-center rounded-2xl bg-stone-900 text-gold-300">
              {step === 'mobile' ? (
                <Smartphone className="size-5" />
              ) : (
                <KeyRound className="size-5" />
              )}
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-stone-900">
              {step === 'mobile' ? 'Member Login' : 'Verify OTP'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-500">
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
                  className="w-full py-1.5 text-center text-xs font-semibold text-brand-700 hover:text-brand-900"
                >
                  Change mobile number
                </button>
              </form>
            )}
          </Card>

          <div className="mt-5 flex flex-col items-center gap-1 text-center text-xs text-stone-500">
            <p>
              Not registered yet?{' '}
              <Link
                to={ROUTES.membership}
                className="-my-1.5 inline-block py-1.5 font-bold text-brand-700 hover:text-brand-900"
              >
                Apply for membership
              </Link>
            </p>
            <Link to={ROUTES.home} className="-my-1.5 inline-block py-1.5 font-semibold text-stone-500 hover:text-stone-900">
              Back to website
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
