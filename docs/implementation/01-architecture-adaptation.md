# 01 - Architecture Adaptation

Target conventions come from `AGENTS.md`. Reference code (React + Redux +
shadcn-style components + Laravel API endpoints) was mapped onto the target
stack (Vite + React 19 + TypeScript + Tailwind v4 + React Router, `bun`).

## Rules respected

| # | Rule | How it is met |
| --- | --- | --- |
| 1 | Module isolation | All CRM code stays in `src/modules/crm/portal/` (api, components, pages, types, index); public membership in `src/modules/web/membership/`. No cross-module imports; shared code only via `@/constants`, `@/lib`, `@/components/ui`, `@/components/common`, `@/components/layouts`. |
| 2 | Single constants file | Routes (`ROUTES`), nav (`CRM_NAV_GROUPS`, `getCrmNavGroupsForRole`), options (`EDIT_DONATE_BLOOD_OPTIONS`, `GENDER_OPTIONS`, etc.), `API_CONFIG`, `ORGANIZATION` all live in `src/constants/index.ts`. No org literals or route strings hardcoded in module pages. |
| 3 | Backend sitemap | No client sitemap was created or modified. |
| 4 | Central routing | All CRM routes live in `src/routes/crm.routes.tsx`; modules export pages from `index.ts`; modules never import routes. |
| 5 | Session persistence | Session stored via `createJsonStore('crm/session', null)` (key prefix `ask:`), inside the CRM module API. |
| 6 | Shared primitives | Uses `Field`, `Input`, `Select`, `Button`, `ButtonLink`, `Card`, `Badge`, `PageError`, `Logo`, `useLoader`, `formatDate`, `formatINR`, `parseDate`, `cn`, `getInitials`, `resolveApiImageUrl` from shared layers. |
| 7 | No mocked API data | Pages call `crm.api.ts` / `content.api.ts`; loading/error/empty states only; no seeded fake CRM records (localStorage is used only for the session and content module stores where that module's API persists). |
| 8 | Backend field names preserved | Payloads and types use reference names (`user_mobile_number`, `f_mgotra`, `agrawal_image`, `userfamily_sub_data`, `user_mid`, `mtype`, `amount_num`, `priceaga`, `member_type`, etc.). |
| 9 | Type-only imports | `import type` used consistently (`verbatimModuleSyntax` passes `tsc -b`). |
| 10 | Icons | `lucide-react` only; no missing brand icons used. |
| 11 | Images | Website/CRM images resolved with `API_CONFIG` URLs and `resolveApiImageUrl`/`apiAssetUrl`; no local images added under `public/images/`. |
| 12 | Verification | `bun run lint` (oxlint + module boundary check) and `bun run build` (`tsc -b` + boundary check + vite build) both pass. |

## Target-specific adaptations (documented deviations)

1. **Session storage key**: target persists the session under the `ask:` store
   (`ask:crm/session`); reference uses Redux + localStorage. Behaviour
   (token + user name/image/user_type_id, cleared on logout/401) matches.
2. **Event image base URL**: reference builds
   `https://agrawalsamaj.co/crmapi/public/app_images/event/${image}` with
   `no_image.jpg` fallback. Target uses `crmEventImageUrl` with
   `API_CONFIG.crmEventImagesUrl` and renders a "No image" placeholder box when
   missing, failed, or when the file is a non-image (zip/pdf/video etc.). This
   respects the constants rule (no hardcoded domain) and documents the
   deviation.
3. **Pending MID navigation**: reference sidebar omits Pending MID (route still
   exists); target keeps the nav item for roles 2/3 as a deliberate usability
   deviation.
4. **Membership payload cleanup**: target appends `upload_doc_proof` once
   (reference appends it twice - reference bug), and clears dependent
   spouse/organisation fields when `married` / `f_motherorga` is toggled off
   (reference leaves hidden values in the payload). Intentional data-quality
   improvements; validators and fee tiers match.
5. **Member view header actions**: reference shows only a Back button; target
   shows Back only (removed generic Other Details document card and header
   actions that had no reference counterpart).
6. **Auth store**: target adds a friendlier message for API `code: 402` /
   "inactive" (membership not activated) while keeping reference messages for
   all other cases (missing token -> server `msg` or "Invalid OTP").
7. **Extra client validation guard**: login page rejects empty/non-10-digit
   mobile before calling the API (reference checks `!username` client-side,
   digits-only input filter and 10-digit format are enforced at input/check
   stage); error texts preserved.
8. **Documented stricter/relaxed validator choices**:
   - `AssignMidPage`: aligned with reference (`required` + `maxLength=4`,
     no digits-only/exact-length rule).
   - `MemberEditPage`: aligned with reference (10-digit mobile required,
     optional PAN pattern).
   - `ProfilePage`: aligned with reference (27 required fields + email format
     + parseable DOB, future DOB allowed); removed target-only PAN/pincode/
     mobile-length/spouse-required rules.
   - `FamilyMemberFormPage`: aligned (required name/relation/gender/DOB only,
     future DOB allowed), and keeps full fetched record when PUTting edit.
9. **Target-only website content module**: no reference counterpart; kept and
   verified for routes/build (P4).
