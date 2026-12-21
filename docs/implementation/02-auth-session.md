# 02 - Auth & Session

Reference: `src/app/auth/login`, `src/constants/apiConstants.js`
(`web-check-mobile-no`, `web-login`). Target:
`src/modules/crm/portal/pages/LoginPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts`, `CrmShell.tsx`.

## Flow

1. `/login` - if a session already exists, redirect to `ROUTES.crm`.
2. Mobile step: digits-only input (non-digits ignored), max 10 chars.
   Client checks required + 10 digits; calls `checkRegisteredMobile`.
3. `web-check-mobile-no`: `{ username }` POST. Response `code: 400` means
   unregistered -> error "Mobile No is not Registered".
4. OTP step: OTP numeric filter; 4-digit required check via `validateOtp`.
5. `web-login`: `{ username, password }` POST. Requires
   `UserInfo.token`; otherwise error is server `msg`/`message` or
   "Invalid OTP". API `code: 402` / "inactive" message maps to an inactive
   account message.
6. On success stores `{ token, user: { name, user_type_id, agrawal_image } }`
   using `createJsonStore('crm/session', null)` (`ask:crm/session`) and
   navigates to `/crm`.

## Session guards

- `crmRequest` adds `Authorization: Bearer <token>`; on HTTP 401 clears the
  session and redirects to `/login` (except when already on login).
- `CrmShell` redirects to `/login` when no session.
- Logout clears session and navigates to `/login`.
- Roles: `isCrmAdmin` true for `user_type_id` `"2"` or `"3"`;
  `isCrmSuperAdmin` true for `"3"`.

## Conditions catalogued (14)

| ID | Condition | Status |
| --- | --- | --- |
| A1 | Logged-in user visiting `/login` redirects to CRM home | Code-verified; render unverified |
| A2 | Mobile input filters non-digits and caps length at 10 | Code-verified; render unverified |
| A3 | Empty mobile shows "Please enter mobile number" | Code-verified; render unverified |
| A4 | Non-10-digit mobile shows 10-digit validation error | Code-verified; render unverified |
| A5 | API `code: 400` on check-mobile -> "Mobile No is not Registered" | Code-verified; live API verified (unregistered `9999999999` -> code 400) |
| A6 | OTP required and exactly 4 digits | Code-verified (validator); render unverified |
| A7 | Missing `UserInfo.token` -> server msg or "Invalid OTP" | Code-verified; live login returns `UserInfo.token`; failure path unverified live |
| A8 | `code: 402` / inactive -> inactive account message | Code-verified; live API unverified |
| A9 | Session persists token/name/user_type_id/image under `ask:` key | Code-verified; render unverified |
| A10 | Successful login navigates to `/crm` | Code-verified; render unverified |
| A11 | Any 401 API response clears session + redirects `/login` | Code-verified; live API unverified |
| A12 | `CrmShell` without session redirects `/login` | Code-verified; render unverified |
| A13 | Logout clears session + navigates `/login` | Code-verified; render unverified |
| A14 | Admin = roles 2/3; super admin = role 3 | Code-verified |

## Deviations

- Target adds explicit client messages for empty and non-10-digit mobile
  (reference relies on input constraints / minimal check).
- Target maps inactive (`402`) to a helpful message.
