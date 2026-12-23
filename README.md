# Agrawal Samaj (Karnataka) Website

Public website for **Agrawal Samaj (Karnataka) Regd.**, built with Vite, React 19, TypeScript, Tailwind CSS v4 and React Router.

> **Current scope:** only the **Home** page module (`src/modules/web/home`) is present. All other web modules and CRM modules have been removed for now.

Content is sourced from `agrawal_samaj_karnataka_complete_website_data_export.md`; `homePage-design.jpeg` is the visual reference.

## Architecture rules

1. **Module isolation (Rule 1):** *"make sure all module has own moduel own all component so 1 effect never effect to another module"*
   - Every module under `src/modules/<area>/<module>` owns its own `api/`, `components/`, `pages/`, `types/` and `index.ts`.
   - A module may import **only** its own files and the shared layers: `@/constants`, `@/lib`, `@/components/ui`, `@/components/common`, `@/components/layouts`.
   - A module must **never** import from another module, directly or transitively through module state.
   - Module state stays inside that module. Browser persistence uses `createJsonStore` with a unique `ask:` key owned by the module.
2. **Single source of truth (Rule 2):** always consume constants; never duplicate or hardcode shared data across modules.
   - **All** shared content, types, helpers, route paths, navigation and seed data live in one file: `src/constants/index.ts` (imported as `@/constants`).
   - Organisation literals (name, phone numbers, email/domain, office address, membership form path, copyright) must not be written inside components, modules or routes.

Both rules are enforced automatically by `scripts/check-module-boundaries.mjs`, wired into `lint` and `build`.

## Routing

All route configuration is **centralised** in `src/routes`:

```
src/routes/
├── index.tsx        # routeConfig + createBrowserRouter -> exported router
└── web.routes.tsx   # "/" (WebLayout) and public page routes
```

- Route paths come from `ROUTES` and `toChildPath()` in `src/constants/index.ts`.
- Modules export their page components from their `index.ts`; route files import those page components by module barrel.
- Modules must not contain `routes.tsx` / `routes.ts` and must not import `src/routes`.
- `src/App.tsx` only renders `<RouterProvider router={router} />` using `@/routes`.

## Module layout

There is one area: `src/modules/web`. Every module follows the same structure:

```
src/modules/<area>/<module>/
├── api/          # async data access and module-local persistence
├── components/   # UI owned exclusively by this module
├── pages/        # route-level page components
├── types/        # module-local TypeScript types
└── index.ts      # public exports (page components)
```

### Public web modules (`src/modules/web`)

- `home` — the only active module.

## Shared layers

| Path | Purpose |
| --- | --- |
| `src/constants/index.ts` | Single source of truth for all shared data, types, helpers and `ROUTES` |
| `src/lib` | Generic helpers (`utils.ts`, `local-store.ts`, `use-loader.ts`) |
| `src/components/ui` | Design-system primitives (Button, Card, Badge, Field, Modal, ConfirmDialog, etc.) |
| `src/components/common` | Shared presentational components (Logo, PageHero, PageHeader, PageLoading, PageError, NotFoundPage, SectionHeading) |
| `src/components/layouts` | `WebLayout` |
| `src/routes` | Centralised route configuration (not importable from modules) |

## Adding a module

1. Create `src/modules/<area>/<name>/` with `api/`, `components/`, `pages/`, `types/` and `index.ts`.
2. Put any new shared content in `src/constants/index.ts`. Use `ROUTES` for internal paths and keep navigation in the same file.
3. If the module persists data, create a module-owned store with `createJsonStore('<area>-<module>', seedFromConstants)` (keys are prefixed with `ask:` automatically).
4. Export the page component from the module's `index.ts`.
5. Register the route in `src/routes/web.routes.tsx`.
6. Run `bun run lint` and `bun run build`.

## Scripts

```bash
bun install
bun run dev            # Start Vite dev server
bun run lint           # oxlint + module boundary & constants checks
bun run lint:modules   # Module boundary & constants checks only
bun run build          # tsc -b + boundary checks + vite build
bun run preview        # Preview production build
```


userType  = 1 - user
userType = 2 - admin
userType =  3 - superadmin

## Local persistence

Browser persistence uses `createJsonStore` (`localStorage` keys prefixed with `ask:`). Each module owns its own keys; data is seeded from `src/constants/index.ts` and never shared across modules at runtime.
