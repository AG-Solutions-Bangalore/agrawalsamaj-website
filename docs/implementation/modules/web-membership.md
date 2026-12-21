# Module: web-membership (P1 public Samaj form)

Source: `src/modules/web/membership/` (`MembershipPage.tsx`,
`RegisterForm.tsx`, `RegisterStepper.tsx`, `OtpDialog.tsx`,
`api/membership.api.ts`, `api/register-steps.ts`, `types/index.ts`).

Reference: `src/app/auth/Register.jsx` and its validators / step components.

Interpretation: "Samaj form" = public Samaj membership registration form.
No code changes were needed after field-by-field comparison.

Conditions: 16:

| ID | Condition | Status |
| --- | --- | --- |
| S1 | Name required, min 2 chars | Code-verified |
| S2 | Gender, Gotra, State required | Code-verified |
| S3 | Mobile required, exactly 10 digits, rejects repeated digits | Code-verified |
| S4 | Email required with email pattern | Code-verified |
| S5 | DOB required, not in future | Code-verified |
| S6 | Qualification + proof identification required; PAN required in pattern | Code-verified |
| S7 | Father name min 2; father mobile 10 digits starting 6-9, no repeated digits | Code-verified |
| S8 | Native place, residential address/landmark/city required with min lengths | Code-verified |
| S9 | Residential pincode `[1-9][0-9]{5}` | Code-verified |
| S10 | WhatsApp number 10 digits | Code-verified |
| S11 | Resident in Bangalore since year 1900..current year | Code-verified |
| S12 | Introducer name/membership no/phone (10 digits)/address required | Code-verified |
| S13 | When `married === 'Yes'`: spouse fields validated; spouse mobile 6-9 pattern; spouse DOB and anniversary not in future | Code-verified |
| S14 | When `f_motherorga === 'Yes'`: org name + type required | Code-verified |
| S15 | Document proof + profile image required files; `upload_doc_proof` appended once (reference twice - documented bug), `agrawal_image` + `agrawal_images` appended, OTP appended, payload map applied | Code-verified |
| S16 | 4-digit OTP dialog with 60s resend timer, resend, step split (personal, documents, family, contact, intro), fee tiers 5100/11100 match reference | Code-verified |

Deviations:
- Target clears dependent spouse/organisation values when the parent toggle
  is set to non-Yes; reference leaves hidden values in the payload.
- Target appends `upload_doc_proof` once instead of twice.

Unverified: public membership form submission, its own OTP dialog API, and
browser rendering (CRM login/OTP were separately verified live on
2026-12-21); no change was made to this module in this pass.
