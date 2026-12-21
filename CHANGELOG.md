# Decision log — Character Catalog (Task 2)

## Session 1 — 2026-12-15: Project setup & architectural decisions

### Decision 1: Router library — React Router v8

- **Options considered:** React Router vs TanStack Router.
- **Choice:** `react-router` (v8).
- **Justification:** React Router is the ecosystem standard with mature nested-layout (`<Outlet />`) primitives, first-class URL search-param hooks (`useSearchParams`), and straightforward testability via `createMemoryRouter` without codegen or build-plugin overhead. It also stays decoupled from data-fetching/state libraries we will evaluate in Tasks 3 and 4.

### Decision 2: React Router mode — Data mode (`createBrowserRouter` + `RouterProvider`)

- **Options considered:** Data mode (`createBrowserRouter`) vs Declarative mode (`<BrowserRouter>` + `<Routes>`).
- **Choice:** Data mode (`createBrowserRouter` + `RouterProvider`).
- **Justification:** Defining the route tree as a typed `RouteObject[]` array keeps routing configuration centralized in `src/router.tsx`, makes nested layouts explicit, and lets tests mount the exact same route table inside `createMemoryRouter` with deterministic `initialEntries`.

### Decision 3: URL schema — `/characters` & `/characters/:id` with `?page=N&search=Q`

- **Options considered:** Path-encoded pagination (`/:page/:id`) vs query-param pagination (`?page=2&search=rick`) with nested detail param (`/characters/:id`).
- **Choice:**
  - `/` redirects to `/characters?page=1` so `?page=1` is always explicit in the URL.
  - `/characters?page=<n>&search=<query>` renders the paginated character catalog.
  - `/characters/:id?page=<n>&search=<query>` renders the character detail panel beside the list via `<Outlet />`, preserving the active page and search query.
  - `/about` renders the About page; `*` renders the 404 page.
- **Justification:** Pagination and search are orthogonal filter parameters that belong in the query string, while the selected entity is a RESTful resource identifier (`:id`) that maps naturally to a nested child route rendered through `<Outlet />`.

### Decision 4: E2E test scope & structure — Playwright with Page Object helpers

- **Options considered:** Inline selectors per test vs lightweight Page Object Model (`e2e/pages/`).
- **Choice:** Page Object Model (`e2e/pages/catalog.page.ts`) with deterministic API route mocking (`e2e/fixtures/mockApi.ts`) covering pagination, master-detail open/close, search + page reset, About navigation, and 404 recovery.
- **Justification:** Encapsulating user-facing locators (`getByRole`, `getByLabel`, `getByPlaceholder`) in a small page object keeps specs readable and resilient to markup refactors while testing strictly user-visible behavior against the production build (`pnpm build && pnpm preview`).

### Step summary

- Branched `routing_presetslrdev` from `routing`.
- Installed project dependencies and added `react-router`.
- Recorded initial architectural decisions.

## Session 2 — 2026-12-16: API client & core SPA routing

- Added typed Rick & Morty API client (`src/api/rickAndMorty.ts`) with `AbortSignal` support and graceful handling of HTTP 404 empty search responses.
- Configured React Router data mode (`src/router.tsx`) with a shared `Layout` component rendering child routes through `<Outlet />`.
- Implemented root redirect `/` → `/characters?page=1`, `AboutPage` with author info and RS School link, and `NotFoundPage` for unknown routes.

## Session 3 — 2026-12-17–18: URL-synced catalog pagination & search

- Built `useCatalogSearchParams` to keep `page` (always explicit, defaulting to `1`) and `search` synchronized with the URL.
- Implemented `useCharacters` with `AbortController` and derived loading state (avoiding synchronous `setState` in effects).
- Added `CharacterCard`, condensed `Pagination` (visible only after data loads), and `SearchBar` (resets pagination to page 1 on submit/clear and stays in sync on browser Back/Forward via `key={search}`).

## Session 4 — 2026-12-19: Master-detail view via nested Outlet

- Added nested child route `/characters/:id` rendered through `<Outlet />` beside the character grid in a responsive split layout.
- Implemented `useCharacterDetails` with `AbortController` and derived loading state.
- Added `CharacterDetailPage` with loading indicator, error retry, character metadata, and a Close button that navigates back to `/characters` while preserving `page` and `search` query params.

## Session 5 — 2026-12-20: Unit tests & Playwright E2E suite

- Added Vitest + React Testing Library suites covering API client, Pagination edge cases, URL-synced pagination/search, master-detail `Outlet` open/close, About page, 404 route, and error retry flows (>95% statement coverage).
- Replaced the smoke test with Playwright E2E specs (`e2e/catalog.spec.ts`) backed by `CatalogPage` Page Object helpers (`e2e/pages/catalog.page.ts`) and deterministic API route mocking (`e2e/fixtures/mockApi.ts`).

## Session 6 — 2026-12-21: SPA deployment fallback & final verification

- Added `public/_redirects` (Netlify / Cloudflare Pages) and `vercel.json` (Vercel) so direct navigation and reloads on nested routes (`/characters/:id`, `/about`, unknown 404 routes) fall back to `index.html`.
- Verified `pnpm verify:harness`, `pnpm lint` (0 warnings, 0 errors), `pnpm format`, `pnpm coverage` (>95% statements/lines, >86% branches), `pnpm build`, and Playwright E2E suite against the production preview server.
