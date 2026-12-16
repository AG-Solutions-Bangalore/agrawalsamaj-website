import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { CONTACT_FORM_WEBMCP } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, Input, Textarea } from '@/components/ui/form'
import { useEnquiryForm } from '../hooks/useContact'

export function ContactFormCard() {
  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const { submitting, submitted, errorMessage, sendEnquiry } = useEnquiryForm()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const ok = await sendEnquiry({
      enquiryFullName: fullName.trim(),
      enquiryMobile: mobile.trim(),
      enquiryEmail: email.trim(),
      enquiryMessage: message.trim(),
    })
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
        toolname={CONTACT_FORM_WEBMCP.form.toolname}
        tooldescription={CONTACT_FORM_WEBMCP.form.tooldescription}
        className="mt-6 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name" required>
            <Input
              name="userName"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              toolparamdescription={CONTACT_FORM_WEBMCP.fields.userName.toolparamdescription}
            />
          </Field>
          <Field label="Mobile Number" required>
            <Input
              name="userMobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              toolparamdescription={CONTACT_FORM_WEBMCP.fields.userMobile.toolparamdescription}
            />
          </Field>
        </div>

        <Field label="Email Address" required>
          <Input
            name="userEmail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            toolparamdescription={CONTACT_FORM_WEBMCP.fields.userEmail.toolparamdescription}
          />
        </Field>

        <Field label="Message" required>
          <Textarea
            name="userMessage"
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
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

        <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
          <Send className="size-4" />
          {submitting ? 'Sending…' : 'Submit Enquiry'}
        </Button>
      </form>
    </Card>
  )
}
