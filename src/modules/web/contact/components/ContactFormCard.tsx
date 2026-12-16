import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { CONTACT_FORM_WEBMCP } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, Input, Textarea } from '@/components/ui/form'
import { validateEnquiryValues } from '../api/contact.api'
import { useEnquiryForm } from '../hooks/useContact'
import type { EnquiryFieldErrors } from '../types'

const FIELD_INPUT_NAMES: Partial<Record<keyof EnquiryFieldErrors, string>> = {
  enquiryFullName: 'userName',
  enquiryMobile: 'userMobile',
  enquiryEmail: 'userEmail',
  enquiryMessage: 'userMessage',
}

export function ContactFormCard() {
  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const { submitting, submitted, errorMessage, fieldErrors, setFieldErrors, clearFieldError, sendEnquiry } =
    useEnquiryForm()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = {
      enquiryFullName: fullName,
      enquiryMobile: mobile,
      enquiryEmail: email,
      enquiryMessage: message,
    }
    const errors = validateEnquiryValues(values)
    setFieldErrors(errors)

    if (Object.values(errors).some(Boolean)) {
      const firstInvalidField = (Object.keys(errors) as Array<keyof EnquiryFieldErrors>).find(
        (key) => errors[key],
      )
      const inputName = firstInvalidField ? FIELD_INPUT_NAMES[firstInvalidField] : undefined
      const control = inputName
        ? (event.currentTarget.elements.namedItem(inputName) as HTMLElement | null)
        : null
      control?.focus()
      return
    }

    const ok = await sendEnquiry(values)
    if (ok) {
      setFullName('')
      setMobile('')
      setEmail('')
      setMessage('')
    }
  }

  return (
    <Card className="border-gold-500/20 p-6 shadow-soft sm:p-8">
      <h2 className="font-display text-2xl font-bold text-brand-900">Send an Enquiry</h2>
      <p className="mt-1.5 text-sm text-muted">
        Reach out for membership, matrimony, Agra Seva, or community assistance.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        toolname={CONTACT_FORM_WEBMCP.form.toolname}
        tooldescription={CONTACT_FORM_WEBMCP.form.tooldescription}
        className="mt-6 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name" required error={fieldErrors.enquiryFullName}>
            <Input
              name="userName"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value)
                clearFieldError('enquiryFullName')
              }}
              placeholder="Your full name"
              toolparamdescription={CONTACT_FORM_WEBMCP.fields.userName.toolparamdescription}
            />
          </Field>
          <Field label="Mobile Number" required error={fieldErrors.enquiryMobile}>
            <Input
              name="userMobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value)
                clearFieldError('enquiryMobile')
              }}
              placeholder="+91 98XXXXXXXX"
              toolparamdescription={CONTACT_FORM_WEBMCP.fields.userMobile.toolparamdescription}
            />
          </Field>
        </div>

        <Field label="Email Address" required error={fieldErrors.enquiryEmail}>
          <Input
            name="userEmail"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              clearFieldError('enquiryEmail')
            }}
            placeholder="you@example.com"
            toolparamdescription={CONTACT_FORM_WEBMCP.fields.userEmail.toolparamdescription}
          />
        </Field>

        <Field
          label="Message"
          required
          error={fieldErrors.enquiryMessage}
          hint="Please share a few details (minimum 10 characters)."
        >
          <Textarea
            name="userMessage"
            required
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              clearFieldError('enquiryMessage')
            }}
            placeholder="How can we assist your family?"
            toolparamdescription={CONTACT_FORM_WEBMCP.fields.userMessage.toolparamdescription}
          />
        </Field>

        {submitted ? (
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            Thank you! Your enquiry has been received by our office team.
          </p>
        ) : null}

        {errorMessage ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {errorMessage}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          aria-label={submitting ? 'Sending' : 'Submit Enquiry'}
          className="group glass-border liquid-glass w-full sm:w-auto"
        >
          <Send className="size-4 shrink-0" aria-hidden="true" />
          <span
            className="relative inline-block h-[1.35em] overflow-hidden leading-[1.35]"
            aria-hidden="true"
          >
            <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
              <span className="block leading-[1.35]">{submitting ? 'Sending…' : 'Submit Enquiry'}</span>
              <span className="block leading-[1.35]">{submitting ? 'Sending…' : 'Submit Enquiry'}</span>
            </span>
          </span>
        </Button>
      </form>
    </Card>
  )
}
