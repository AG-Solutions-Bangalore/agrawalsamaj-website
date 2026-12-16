# Agentic Browsing SEO Module (`src/seo/agentic/`)

Production-ready Agentic Browsing & WebMCP readiness module designed around:

- [Chrome Lighthouse Agentic Browsing Scoring](https://developer.chrome.com/docs/lighthouse/agentic-browsing/scoring)
- [Chrome WebMCP Documentation](https://developer.chrome.com/docs/ai/webmcp/)

All firm details, services, and public routes are derived from the project's single sources of truth: `src/constant/company.ts` and `src/seo/config.ts`.

---

## Architecture

```text
src/seo/agentic/
├── index.ts                # Public API barrel
├── types.ts                # Strict TypeScript interfaces & JSX declarative WebMCP attributes
├── llms.ts                 # Zero-alias llms.txt generator shared with vite.config.ts
├── discoverability.ts      # llms.txt syntax validator, fetch probe & public summary
├── accessibility.ts        # Agent-centric accessibility tree DOM checks (SSR-safe)
├── layout-stability.ts     # CLS, image dimension reservation & font loading checks (SSR-safe)
├── structured-data.ts      # Re-exports src/seo/schemas.ts + DOM JSON-LD duplicate/validity audit
├── validation.ts           # Deterministic local diagnostic runner (no fake Lighthouse score)
├── README.md               # Documentation
└── webmcp/
    ├── capability.ts       # Browser feature detection (document.modelContext / navigator.modelContext)
    ├── validation.ts       # Tool definition & JSON Schema input validation
    ├── registry.ts         # Centralized WebMcpToolRegistry with AbortSignal cleanup
    ├── tools.ts            # Site tools (firm profile, services, contact, public pages, navigation) & declarative form attrs
    └── useWebMcp.ts        # React lifecycle hook mounted once via <Seo />
```

### Design Principles
- **Progressive enhancement**: All WebMCP features are optional and safely no-op in browsers without `modelContext` support.
- **SSR / Prerender safe**: Every DOM, `window`, `document`, and `navigator` access is guarded so `vite-prerender-plugin` executes cleanly in Node/Bun.
- **Zero duplication**: Reuses `src/constant/company.ts`, `src/seo/config.ts`, and `src/seo/schemas.ts`.
- **ICAI compliant**: Exposes only factual firm details, registration number (`FRN`), public routes, and neutral service descriptions—no fees, testimonials, awards, or superlatives.

---

## WebMCP Integration

### Browser Capability Detection
`detectWebMcpCapability()` checks:
1. `document.modelContext` (current Chrome / W3C WebMCP surface using `registerTool(tool, { signal })` and `waitForToolsUntil()`).
2. `navigator.modelContext` (fallback for earlier experimental builds).

It never installs fake polyfills or invents browser APIs.

### Imperative Tools (`webMcpRegistry` + `useAgenticWebMcp`)
`useAgenticWebMcp()` is mounted once inside `src/seo/Seo.tsx` (which itself is mounted once in `src/components/layouts/MainLayout.tsx`). On supported browsers it registers:
- `get_firm_profile` (`readOnlyHint: true`)
- `list_services` (`readOnlyHint: true`, optional `query` filter)
- `get_contact_details` (`readOnlyHint: true`)
- `list_public_pages` (`readOnlyHint: true`)
- `navigate_to_page` (allowlisted strictly to `PRERENDER_ROUTES`: `/`, `/about`, `/contact`)

Tools are validated before registration, protected against duplicates, input-validated at runtime, and automatically unregistered via `AbortController` on unmount.

### Declarative Form Support (`CONTACT_FORM_WEBMCP`)
`src/modules/contact/sections/ContactSection.tsx` spreads `CONTACT_FORM_WEBMCP.form` (`toolname`, `tooldescription`) and `CONTACT_FORM_WEBMCP.fields.*` (`toolparamdescription`) onto the enquiry `<form>` and its inputs. `toolautosubmit` is intentionally omitted so user review and confirmation remain required.

---

## Discoverability (`llms.txt`)

- `generateLlmsTxt()` in `src/seo/agentic/llms.ts` builds `/llms.txt` from `company`, `services`, and `PRERENDER_ROUTES`.
- `vite.config.ts` emits `dist/llms.txt` during `vite build` and serves `/llms.txt` in both `vite dev` and `vite preview`.
- `VitePWA` excludes `/llms.txt`, `/robots.txt`, and `/sitemap.xml` from `navigateFallbackDenylist` so the Service Worker never returns an HTML shell for machine-readable files.

---

## Agentic Validation (Local Diagnostics)

`runAgenticValidation()` runs deterministic local checks for:
- WebMCP browser capability & registered tool count
- Tool JSON Schema validity
- `llms.txt` syntax & optional `/llms.txt` HTTP availability
- Agent-centric accessibility signals (button/link names, input labels, `aria-hidden` focusability, image `alt`)
- Layout stability signals (CLS entries, reserved image dimensions, font loading)
- JSON-LD structured data validity & duplicate detection

Each result returns `{ name, category, status, description, recommendedFix }` where `status` is `'pass' | 'fail' | 'warning' | 'unsupported'`. Local validation **never** fabricates a Lighthouse Agentic Browsing score.

---

## Browser Requirements & Lighthouse Testing

### Browser Requirements
- **Chrome 150+** (or Chrome Canary/Dev) for native Lighthouse Agentic Browsing audits and WebMCP inspection.
- Enable **`chrome://flags/#enable-webmcp-testing`** locally to test imperative and declarative WebMCP tools in the browser.
- For production origin testing without local flags, enroll the origin in the **Chrome WebMCP Origin Trial**.

### Running Lighthouse Against the Production Build

1. Build and serve the production SSG output:
   ```bash
   bun run build
   bun run preview
   ```
2. In a separate terminal, run the Lighthouse Agentic Browsing script (not included in the browser bundle):
   ```bash
   bun run lighthouse:agentic
   ```
   Or target a running dev server or specific route:
   ```bash
   bun run lighthouse:agentic -- --url=http://localhost:4173/contact
   ```
3. Or run inside Chrome DevTools (`F12` → **Lighthouse** tab → select **Agentic Browsing** → **Analyze page load**).
