# Module: crm-website-content (target-only, out of parity scope)

Source: `src/modules/crm/portal/pages/WebsiteContentPage.tsx`,
`BlogFormPage.tsx`, `FaqFormPage.tsx`,
`src/modules/crm/portal/api/content.api.ts`,
`src/modules/crm/portal/components/ContentModals.tsx`,
`RichTextEditor.tsx`.

Reference: **none** in `ask-new-crm`. Endpoints mirror the target-only
`vv-studio` CRM (`category`, `blog`, `client`, `gallery`, `faq`,
`testimonial`). Kept for P4 (every page/module working); excluded from parity
condition totals comparisons against reference.

Conditions reviewed: 10:

| ID | Condition | Status |
| --- | --- | --- |
| W1 | `/crm/website/*` routes resolve for all six kinds plus blog/faq new/edit | Code-verified; render unverified |
| W2 | Nav items visible only to super admin (role 3) | Code-verified |
| W3 | Lists load from content endpoints with CRM bearer token | Code-verified; live API unverified |
| W4 | Image URLs resolved via response `image_url` or kind-specific public asset path fallback | Code-verified |
| W5 | Create/edit modals for category/client/gallery/testimonial with validation + multipart upload | Code-verified; render unverified |
| W6 | Blog form requires title, slug, description, banner image (new), alt text; uses rich text editor | Code-verified; render unverified |
| W7 | FAQ form requires target page/category and at least one question with answer | Code-verified; render unverified |
| W8 | Status toggle with PATCH plus fallback update for backends rejecting PATCH | Code-verified; live API unverified |
| W9 | Delete attempts hard delete, falls back to setting status Inactive | Code-verified; live API unverified |
| W10 | Content 401 clears session and redirects to login | Code-verified |

Known caveats:
- Live backend responses (e.g. Laravel status routes) could not be verified.
- Two lint warnings in module pages are exhaustive-deps style warnings only
  (EventsPage/FamilyMemberListPage, not content pages); content pages have
  `set-state-in-effect` warnings.

Unverified: all browser rendering and live API calls.
