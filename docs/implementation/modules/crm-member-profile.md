# Module: crm-member-profile

Source: `src/modules/crm/portal/pages/ProfilePage.tsx`,
`src/modules/crm/portal/components/MemberForm.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (`validateMemberProfileDraft`,
`updateCrmProfile`, `fetchCrmProfile`, `normalizeMemberForForm`).

Reference: `src/pages/profile/Profile.jsx`.

Conditions: 8:
1. Profile loads saved values for all reference fields.
2. 27 reference fields are required (required error messages).
3. Email must be valid format when present.
4. DOB must be parseable (future allowed).
5. No PAN/pincode/mobile-length/spouse-required extra rules.
6. Digit-only fields filter digits; PAN input uppercase; maxLength respected.
7. `donate_blood` options Yes/No only.
8. Update payload maps reference fields (`agrawal_images`,
   `user_proof_docs`, `f_mgodra` -> `f_mgotra`, `appli_name`, etc.) via
   `update-web-register?_method=PUT`.

All code-verified; validators smoke-tested; profile fetch + gotra/state
verified live on 2026-12-21; profile update/render unverified.

Deviation: target previously enforced stricter rules; they were removed to
match reference HTML-only validation.
