# CRM Parity Implementation Docs

This folder documents the parity work bringing the target CRM portal
(`src/modules/crm/portal/`) in line with the reference CRM
(`ask-new-crm`, cloned read-only at
`C:\Users\ADITYA\AppData\Local\Temp\opencode\ask-new-crm`).

## Documents

| Doc | Scope |
| --- | --- |
| [00-reference-analysis.md](00-reference-analysis.md) | Reference repo truth sources, what parity means, interpretation of P0-P4 |
| [01-architecture-adaptation.md](01-architecture-adaptation.md) | How reference patterns map onto target rules (`AGENTS.md`) |
| [02-auth-session.md](02-auth-session.md) | Login, OTP, session persistence, roles, logout |
| [03-dashboard-navigation.md](03-dashboard-navigation.md) | Dashboard, sidebar groups, role visibility, shell |
| [04-members-lists-edit.md](04-members-lists-edit.md) | Member lists, admin edit, member profile |
| [05-member-view.md](05-member-view.md) | Member view page sections and conditions |
| [06-member-print.md](06-member-print.md) | Print and PDF export |
| [07-family-members.md](07-family-members.md) | Family member list/create/edit |
| [08-events.md](08-events.md) | Mahila and Samaj events |
| [09-implementation-progress.md](09-implementation-progress.md) | Progress, counts, test/build results, blockers |
| `modules/*.md` | Per-module condition checklists and deviations |

## Interpretation notes

- **"Samaj form" (P1)** is interpreted as the public Samaj membership
  registration form in `src/modules/web/membership/`, verified against the
  reference `src/app/auth/Register.jsx`, `RegisterStepper`, `OtpDialog` and
  the fee tiers / payload map. Target had no separate "Samaj form" page in the
  CRM portal, and this is the only public membership form in the target.
- **Website content CRM pages** (`WebsiteContentPage`, `BlogFormPage`,
  `FaqFormPage`, `content.api.ts`, `ContentModals.tsx`, `RichTextEditor.tsx`)
  have **no reference counterpart** in `ask-new-crm`; they mirror the
  target-only `vv-studio` endpoints. They are documented as **out of parity
  scope** but were reviewed for working functionality (P4).
- **Reference-only static/utility pages** omitted deliberately:
  `/developer` (AG Solutions credit card), `/settings` (theme color picker),
  `/maintenance` (static under-maintenance). `/download` maps to target
  `ReportsPage`; `/register` maps to target public membership form.

## Status vocabulary

- **Code-verified** - logic matches the reference by code review, compiles
  (`tsc -b`), passes lint/boundary check, and where applicable passes the
  validator smoke test.
- **Live-API-verified (read/download)** - read-only endpoints were exercised
  against `https://agrawalsamaj.co/crmapi/public/api` on 2026-12-21 with a
  registered mobile login; response shapes matched target unwrapping. See
  [09-implementation-progress.md](09-implementation-progress.md).
- **Render/write-unverified** - visual layout, browser interaction, print
  output, and write/mutation flows could NOT be exercised in this environment:
  - No browser was attached to the session (`DevToolsActivePort` missing,
    `browser.not_attached`), and test tooling/browsers were not installed
    per workspace policy.
  - Mutating endpoints (profile/member/family/MID updates, website content,
    membership submission) were not run against production data.
