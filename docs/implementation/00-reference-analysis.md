# 00 - Reference Analysis

## Reference source of truth

Read-only clone: `C:\Users\ADITYA\AppData\Local\Temp\opencode\ask-new-crm`.

Key truth files used:

| Area | Reference file(s) |
| --- | --- |
| Routes | `src/routes/app-routes.jsx`, `protected-route.jsx` |
| Sidebar/nav | `src/components/app-sidebar.jsx` |
| API endpoints | `src/constants/apiConstants.js` (`WEB_API`) |
| Login | `src/app/auth/login` |
| Public registration | `src/app/auth/Register.jsx` |
| Dashboard | `src/pages/dashboard/Home.jsx` |
| Member lists | `src/pages/lifeTimeMember/LifeTimeMemberList.jsx`, `patronMember/PatronMemberList.jsx`, `newRegister/NewRegisterList.jsx`, `pendingMid/PendingMidList.jsx` |
| Member edit | `src/pages/profile/MemberEdit.jsx` |
| Member profile | `src/pages/profile/Profile.jsx` |
| Member view | `src/pages/commonPage/MemberView.jsx` |
| Member print | `src/pages/commonPage/MemberPrint.jsx` |
| MID assign | `src/pages/commonPage/NewMidAssign.jsx` |
| Family list/form | `src/pages/familyMember/FamilyMemberList.jsx`, `AddFamilyMember.jsx`, `EditFamilyMember.jsx` |
| Events | `src/pages/event/SamajList.jsx`, `MahilaList.jsx` |
| Downloads | `src/pages/download/Download.jsx` |
| Reference-only static pages | `src/pages/developer/Developer.jsx`, `src/app/setting/setting.jsx`, `src/pages/maintenance/Maintenance.jsx` |

## Parity priorities

- **P0 Business conditions/logic** - every reference condition, gating rule
  and payload shape preserved; no invented rules, no mock API data, no renamed
  backend fields.
- **P1 Samaj form restoration** - public membership registration parity
  (validators, required fields, payload map, OTP dialog, steps, fees).
- **P2 Correct data display** - lists, view, profile reflect API fields with
  reference formatting and conditions.
- **P3 Print/document layouts** - print page and PDF export layout parity.
- **P4 Every page/module working** - including target-only website content
  pages; routes resolve, build/lint clean.

## Shared reference rules that recur

- Role ids: `"3"` = super admin, `"2"` = admin, `"1"` = member.
- Super admin gates: MID assignment, member printing, delete-style operations.
- Admin (`"2"` or `"3"`) sees membership lists, reports, events, dashboard
  metric cards, and "Download Reports" action.
- Dates render `DD-MM-YYYY` (default) and `DD MMM YYYY` for family DOB in
  member view; print shows `DD-MM-YYYY` / `N/A` for invalid or zero dates.
- Empty API fields render as `Not provided` (member view), `-`/`N/A`
  (print/family table), or `—` (tables).
- MySQL zero dates `0000-00-00 00:00:00` are treated as empty.
- `donate_blood`: profile uses `Yes`/`No`; admin edit adds `In Emergency`.
- Family create payload: `{ no_of_family, userfamily_sub_data }`; family edit
  PUTs the whole fetched record back to `update-web-family-member/{id}`.
- Member edit payload: FormData of non-empty member fields + `agrawal_image` /
  `user_proof_doc`, POST to `update-web-register-admin/{id}?_method=PUT`.
- Member profile update explicit mapping (including `f_mgodra` -> `f_mgotra`).

## Live API verification

- Initially `GET https://agrawalsamaj.co/crmapi/public/api/fetch-web-events/samaj`
  failed from this environment with "connection was closed unexpectedly".
- On 2026-12-21, read-only calls via PowerShell `Invoke-RestMethod` succeeded
  with a registered mobile login: check-mobile, login, gotra, state, profile,
  all four member lists, family list/single/view, member data, both event
  lists, and both CSV reports. Real response shapes and image base URLs
  matched `API_CONFIG` and target unwrapping; see `09-implementation-progress.md`.
- Write/mutation endpoints were deliberately not run against production.
