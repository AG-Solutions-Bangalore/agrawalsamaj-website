# 04 - Member Lists, Edit & Profile

Reference: `LifeTimeMemberList.jsx`, `PatronMemberList.jsx`,
`NewRegisterList.jsx`, `PendingMidList.jsx`, `MemberEdit.jsx`,
`Profile.jsx`. Target: `MemberListPage.tsx`, `MemberEditPage.tsx`,
`ProfilePage.tsx`, `MemberForm.tsx`, `crm.api.ts`.

## Lists (single component, four kinds)

Endpoint mapping copied from reference `WEB_API`:
`life -> fetch-web-life-time-members`, `patron -> fetch-web-patron-members`,
`new -> fetch-web-new-register`, `pending -> fetch-web-pending-mid`.

| Kind | Columns | Actions |
| --- | --- | --- |
| Life / Patron | SL No, MID, Full Name, Mobile, Intro By, Action | View, Edit; Print only if super admin |
| New Registrations | SL No, Amount, Full Name, Mobile, Intro By, Reg Date, Actions | Assign MID + Print only if super admin; View; Edit |
| Pending MID | SL No, Full Name, Mobile, Amount, Introduced By, Reg Date, Actions | View; Assign MID only (pencil icon, all roles per reference); no edit/print |

Additional list behaviour:
- Search across name, mobile, MID, intro-by, email, "MID xxxx", formatted
  registration date.
- Mobile filter (all / with mobile / without mobile), clear filters, record
  count.
- Refresh button; skeleton loading; `PageError` with retry; empty message.
- Amount formats with `formatINR` when numeric > 0 else raw value / `—`.
- Dates `DD-MM-YYYY`; missing values `—`.
- Mobile card layout below `md`.
- Row actions pass `state.from` so back navigation returns to the list.

## Admin member edit (`MemberEditPage`)

- Loads member view (`fetch-web-family-member-view/{id}`), gotras, states.
- Form has MID read-only (`MemberForm`), all member fields, image and document
  upload with local preview; `donate_blood` options include `In Emergency`.
- Validation (`validateMemberEditDraft`): mobile required `/^[0-9]{10}$/` ->
  "Invalid mobile number"; PAN only when filled, pattern
  `/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/` -> "Invalid PAN number".
- Save builds FormData with non-empty member scalars (excluding `id`,
  `agrawal_image`, `user_proof_doc`) plus `agrawal_image` / `user_proof_doc`
  files, POST `update-web-register-admin/{id}?_method=PUT`.

## Member profile (`ProfilePage`)

- Loads `fetch-web-register-user-edit` (supports fields directly under `data`
  or nested `userdata`) plus gotras/states.
- 27 required fields as in reference (`PROFILE_REQUIRED_FIELDS`).
- Extra rules: email format; DOB parseable (`allowFuture: true`). No PAN,
  pincode, mobile-length or spouse-required rules (removed to match reference
  HTML-only validation).
- `MemberForm` digit filters for digit fields, uppercase PAN, maxLength
  constraints, `donate_blood` Yes/No only.
- Save builds FormData with reference mapping including `agrawal_images`,
  `user_proof_docs`, `f_mgodra` -> `f_mgotra`, `appli_name`, etc., POST
  `update-web-register?_method=PUT`.

## Conditions catalogued (20: lists 14, edit 6)

| ID | Condition | Status |
| --- | --- | --- |
| L1 | Each kind calls its own reference endpoint | Code-verified |
| L2 | List falls back across response shapes (`data`, named keys, arrays) | Code-verified; live API verified (`data` arrays for all four lists) |
| L3 | Life/Patron columns exact | Code-verified; render unverified |
| L4 | New registration columns exact | Code-verified; render unverified |
| L5 | Pending MID columns exact | Code-verified; render unverified |
| L6 | Assign MID on New only for super admin | Code-verified |
| L7 | Print shown for super admin on non-pending lists | Code-verified |
| L8 | Edit hidden on Pending MID | Code-verified |
| L9 | Pending MID shows View + Assign MID always | Code-verified |
| L10 | Search filter fields | Code-verified |
| L11 | Empty/loading/error states | Code-verified; render unverified |
| L12 | Amount formatting fallback | Code-verified (logic) |
| L13 | Date formatting / missing value fallback | Code-verified (smoke: `formatDate`) |
| L14 | Row navigation carries `from` state | Code-verified |
| E1 | Mobile required 10 digits with exact message | Smoke-tested |
| E2 | Optional PAN checked only when non-empty | Smoke-tested |
| E3 | PAN invalid message | Smoke-tested |
| E4 | Edit loads full member + option lists | Code-verified; live fetch shape verified (member data endpoint) |
| E5 | MID read-only on edit | Code-verified; render unverified |
| E6 | Edit payload FormData + update endpoint | Code-verified; live API unverified (mutation not run) |

Profile conditions are tracked in `modules/crm-member-profile.md` (8).

## Deviations

- List search/mobile filter/refresh are target UX additions (reference has
  basic search on some lists); they do not change reference columns/gating.
- Profile validation was trimmed to match reference (target previously had
  stricter rules).
