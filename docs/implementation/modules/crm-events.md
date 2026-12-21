# Module: crm-events

Source: `src/modules/crm/portal/pages/EventsPage.tsx`,
`src/modules/crm/portal/api/crm.api.ts` (`fetchCrmEvents`,
`crmEventImageUrl`).

Reference: `SamajList.jsx`, `MahilaList.jsx`.

Conditions: 8 (EV1-EV8, see `../08-events.md`). All code-verified; both
event endpoints (Samaj 6 rows, Mahila 5 rows) and image base verified live on
2026-12-21; render unverified.

Rules:
- Mahila/Samaj endpoints and exact titles/descriptions.
- Search across name/description/time/address.
- Columns SL No, Event, Date & Time, Location/Venue, Preview.
- Date `DD MMM YYYY` + raw time; Location/Venue label and pin per category.
- Thumbnail with "No image" fallback for missing/failed/non-image files.

Deviations: image base uses `API_CONFIG.crmEventImagesUrl`; placeholder text
box instead of `no_image.jpg`; tolerant response unwrapping.
