# AGENTS.md

Guidance for anyone (human or AI) working in this repository.

## Non-negotiable architecture rules

1. **Module isolation — Rule 1:** *"make sure all module has own moduel own all component so 1 effect never effect to another module"*
   - Every module lives at `src/modules/<area>/<module>/` and owns `api/`, `components/`, `pages/`, `types/` and `index.ts`.
   - Modules may import only their own files and the shared layers: `@/constants`, `@/lib`, `@/components/ui`, `@/components/common`, `@/components/layouts`.
   - Never import from another module. Never create shared mutable module state. Persist module state only through that module's API using `createJsonStore` with unique `ask:` keys.
2. **Constants are the single source of truth — Rule 2:** always consume constants; never duplicate or hardcode shared data.
   - All shared data, types, helpers, routes, navigation and seeds live in **one file**: `src/constants/index.ts`, imported as `@/constants`. Do not create separate files in `src/constants`.
   - Route paths live in `ROUTES`; organisation details in `ORGANIZATION`; navigation in the same constants file.
   - Never hardcode organisation literals outside `src/constants` (name, phone numbers, email/domain, office address, PIN, membership form path, copyright). Never hardcode internal route URL strings; use `ROUTES` / `toChildPath`.
   - CRM has no real APIs right now; do not add fake CRM API layers unless requested.
3. **Backend-managed sitemap — Rule 3:**
   - Do **NOT** create, generate, or emit `sitemap.xml` on the client side, in `public/`, in `vite.config.ts`, or via frontend build scripts. The sitemap is generated and managed exclusively by the backend via a webhook/hook.

## Centralised routing

- All route config lives in `src/routes/`:
  - `src/routes/index.tsx` builds and exports `router` from `routeConfig`.
  - `src/routes/web.routes.tsx` owns public routes under `WebLayout` (`/`).
- Modules export page components from `index.ts`. Route files import those pages; modules never import `src/routes`.
- Do not add `routes.tsx` or `routes.ts` inside a module.

## Allowed imports inside modules

- Same module via relative imports (`../api/...`, `../components/...`, `../types`).
- Shared layers: `@/constants`, `@/lib/*`, `@/components/ui/*`, `@/components/common`, `@/components/layouts`.
- External packages (React, React Router, lucide-react, etc.).

Anything else fails the boundary check.

## Conventions

- Stack: Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router (`react-router-dom`), package manager `bun`.
- Use `@/*` alias for `src/*`.
- Use existing UI primitives from `@/components/ui` and common components from `@/components/common` before creating new ones.
- Use `useLoader` + async API functions for page data; API modules seed from single-file constants and wrap localStorage stores with `createJsonStore`.
- Use `formatDate`, `formatINR`, `formatNumber`, `getInitials`, `cn`, `todayISO` from `@/lib/utils`.
- Website images are served from `IMAGE_BASE_URL`; resolve paths with `imageAsset()` from `@/constants` (do not store local images under `public/images/`). Real named committee members use initials avatars, not stock portraits.
- Icon library is `lucide-react` v1.92; brand icons (Facebook, Instagram, etc.) are not exported — use inline SVG or constants helpers. Verify icon names with `tsc`.
- Keep `verbatimModuleSyntax` happy (`import type` for type-only imports) and avoid unused locals/parameters.

## CRM user types

- `userType` / `user_type_id`:
  - `1` = `user`
  - `2` = `admin`
  - `3` = `superadmin`

## Verification

Run before finishing any change:

```bash
bun run lint     # oxlint + scripts/check-module-boundaries.mjs
bun run build    # tsc -b + boundary check + vite build
```

`scripts/check-module-boundaries.mjs` enforces module structure, no cross-module imports, no module-local routes, central route files, and no hardcoded organisation literals outside `src/constants`.
