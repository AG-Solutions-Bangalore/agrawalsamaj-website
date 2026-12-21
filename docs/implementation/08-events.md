# 08 - Events

Reference: `src/pages/event/SamajList.jsx`, `MahilaList.jsx`. Target:
`EventsPage.tsx`, `crm.api.ts` (`fetchCrmEvents`, `crmEventImageUrl`).

## Behaviour

- Endpoints: `fetch-web-events/mahila`, `fetch-web-events/samaj`.
- Titles/descriptions copied from reference:
  - Mahila: "Mahila Events" / "Manage and view specialized community focus
    events for women."
  - Samaj: "Samaj Events" / "Coordinate and view community-wide celebrations
    and spiritual gatherings."
- Search filters event name, description, time, address (case-insensitive).
- Table columns: SL No, Event, Date & Time, Location (Samaj) / Venue
  (Mahila), Preview.
- Event cell: bold `event_name`, `line-clamp-1` `event_des` when present.
- Date & Time: date formatted `DD MMM YYYY` with calendar icon, raw
  `event_time` with clock icon.
- Location cell: map pin + `event_address`; missing `—`.
- Preview: 12x12 thumbnail. Placeholder "No image" when filename missing,
  image load fails, or filename is a non-image extension (zip/rar/pdf/doc/
  video etc.). URL from `crmEventImageUrl` using
  `API_CONFIG.crmEventImagesUrl` or absolute URLs (encoded).
- Refresh button; loading skeleton; error with retry; empty "No events found."
  and no-match states; record count chip.

## Conditions catalogued (8)

| ID | Condition | Status |
| --- | --- | --- |
| EV1 | Category selects correct endpoint | Code-verified; live API verified (samaj 6 rows, mahila 5 rows) |
| EV2 | Title/description match reference | Code-verified |
| EV3 | Search across name/description/time/address | Code-verified |
| EV4 | Columns SL No, Event, Date & Time, Location/Venue, Preview | Code-verified; render unverified |
| EV5 | Event name bold + line-clamped description; date `DD MMM YYYY` + raw time | Code-verified; smoke: `formatDate` |
| EV6 | Location label differs for Samaj vs Mahila with pin icon | Code-verified |
| EV7 | Thumbnail with "No image" fallback for missing/failed/non-image | Code-verified (smoke: `crmEventImageUrl`) |
| EV8 | Loading/error/empty/no-match states | Code-verified; render unverified |

## Deviations

- Image base URL uses project constants (`API_CONFIG.crmEventImagesUrl`)
  rather than the hardcoded reference domain; missing/failed images render a
  "No image" box instead of a reference `no_image.jpg` URL.
- Tolerant response unwrapping (`data: []`, `eventsdata`, first array) is
  target-specific for live API variation.

## Unverified

Both event endpoints and image bases verified live on 2026-12-21; browser
render not observed.
