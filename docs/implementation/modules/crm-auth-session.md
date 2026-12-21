# Module: crm-auth-session

Source: `src/modules/crm/portal/pages/LoginPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (session/auth),
`src/modules/crm/portal/components/CrmShell.tsx` (guard/logout).

Reference: `src/app/auth/login`, `WEB_API` auth endpoints.

Conditions: 14 (A1-A14, see `../02-auth-session.md`). All code-verified;
`web-check-mobile-no` (registered + unregistered) and `web-login` verified
live on 2026-12-21; runtime render unverified.

Key rules:
- `web-check-mobile-no` -> code 400 = "Mobile No is not Registered".
- `web-login` -> requires `UserInfo.token`; error = `msg`/`message` or
  "Invalid OTP"; code 402/inactive -> inactive message (target addition).
- Session stored via `createJsonStore('crm/session', null)` -> `ask:` key.
- 401 clears session and redirects to `/login`.
- Roles: `isCrmAdmin` = user_type_id 2 or 3; `isCrmSuperAdmin` = 3.

Deviations: explicit empty/10-digit client checks and inactive message.
