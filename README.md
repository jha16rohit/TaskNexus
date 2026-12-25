# TaskNexus

**Connect teams. Manage work. Deliver results.**

TaskNexus is a collaborative project execution and workflow management SaaS for students, freelancers, startups and software teams. The product is intended to give teams one place to plan projects, coordinate work, understand capacity, track time and surface delivery risks.

## Status

Phase 0 (repository and frontend initialization) and the first three Phase A tasks are complete.

- [x] T01 — Inspect repository and establish tracking
- [x] T02 — Initialize frontend toolchain
- [x] T03 — Design foundation and media assessment
- [x] T04 — Responsive application shell and navigation
- [x] T05 — Typed mock domain and service adapter
- [ ] T06 — Landing, auth and onboarding UI (next, pending approval)

The frontend toolchain, design foundation, responsive application shell and typed mock data layer are in place. `/` redirects to `/overview`, which opens the shell with its sidebar/rail/mobile drawer, header, workspace and project navigation, breadcrumbs, persisted theme control, command/search overlay and visible mock-mode controls. The mock adapter supplies deterministic fixtures, role switching, persisted CRUD, reset and simulated latency/failure behind typed service contracts; product screens remain honest shell placeholders until T06/T07 consume the data. The T03 design-system preview remains reachable at `/design`. No backend has been started.

The ordered roadmap is in `plan/task.md`, the live checklist is `plan/todo.md` and the full project state is recorded in `plan/memory.md`.

## Repository layout

```text
TaskNexus/
├── frontend/                  # React + TypeScript + Vite application
│   ├── public/                # Direct public URL assets only (when required)
│   ├── src/
│   │   ├── app/               # Router, data providers, shell/navigation, T03 design preview, data-mode notice
│   │   ├── assets/            # Imported UI assets (images, logos, fonts, videos, illustrations)
│   │   ├── components/        # Shared accessible UI primitives and theme controls
│   │   ├── features/          # Domain modules (mock controls, session query hooks; auth/projects/tasks later)
│   │   ├── hooks/             # Shared React hooks (useServices, useTheme, useToast)
│   │   ├── lib/               # Query client/keys, data-mode boundary, calculations, access, dates, utilities
│   │   ├── mocks/             # Deterministic fixtures, mock runtime/database and async service adapter
│   │   ├── stores/            # Reserved for shared UI state if Zustand is justified
│   │   ├── styles/            # Global styles and design tokens
│   │   ├── types/             # Domain, service and env TypeScript contracts
│   │   └── main.tsx
│   ├── tests/                 # Vitest setup and automated tests
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── plan/                      # Approved planning documents and generated tracking files
├── .gitignore
└── README.md
```

Only `frontend/public/`, `frontend/src/assets/` and `frontend/src/stores/` remain empty architecture placeholders with `.gitkeep`; `src/features/` and `src/mocks/` were populated in T05. All frontend-related assets stay inside `frontend/`: use `frontend/src/assets/` for imported UI assets and `frontend/public/` only when an asset specifically requires direct public URL access. Asset subfolders are not created in advance; required files are requested in `plan/asset-requests.md` and supplied by the user inside `frontend/`. Never create a root-level `assets/` directory. The backend will live in a separate root `backend/` directory with its own manifest only after Gate A approval.

## Technology stack

### Installed frontend toolchain

| Area | Technology | Version |
| --- | --- | --- |
| UI | React / React DOM | 19.3.1 |
| Language | TypeScript | 6.0.3 |
| Build tool | Vite | 8.4.6 |
| React plugin | `@vitejs/plugin-react` | 6.4.0 |
| Routing | React Router (`react-router-dom`) | 7.18.8 |
| Server state / data | TanStack Query (`@tanstack/react-query`) | 5.108.9 |
| Icons | Lucide React (`lucide-react`, ISC) | 1.96.0 |
| Styling | Tailwind CSS + `@tailwindcss/vite` | 4.3.5 |
| Linting | ESLint / `@eslint/js` / `typescript-eslint` | 10.17.0 / 10.0.1 / 8.77.0 |
| Formatting | Prettier / `eslint-config-prettier` | 3.10.3 / 10.2.0 |
| Testing | Vitest / jsdom | 5.1.2 / 31.3.0 |
| Component testing | React Testing Library / jest-dom | 16.3.3 / 8.0.0 |

TypeScript is pinned to the compatible `~6.0.3` line because `typescript-eslint` 8.77.0 supports TypeScript `<6.1.0`. Frontend versions are locked in `frontend/package-lock.json`.

### Planned for later tasks (not installed yet)

- **Frontend data and interaction (T06+):** Zustand only if shared UI state is justified, Axios for later API integration, React Hook Form, Zod, dnd-kit, Chart.js. T05 installed TanStack Query only; the mock controls stay local to their dialog and server-shaped data stays in the mock adapter/query cache, so Zustand was not needed.
- **E2E testing (T16):** Playwright and the `test:e2e` script.
- **Backend (T17+, only after Gate A):** Node.js, Express, TypeScript, PostgreSQL, Prisma, Socket.IO, Supertest, Docker Compose.

## Getting started

### Prerequisites

- Node.js `^20.19.0 || >=22.12.0` (verified with Node `24.19.0`)
- npm (verified with npm `11.17.0`)
- Git

### Run the frontend locally

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

The development server prints its local URL (by default `http://localhost:5173`). Copying `.env.example` to `.env` is optional for Phase A; it documents the mock data mode and `.env` files are ignored by Git.

### Frontend scripts

Run these from `frontend/`:

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Start the development server |
| `npm run build` | `tsc -b && vite build` | Type-check and build for production into `dist/` |
| `npm run preview` | `vite preview` | Preview the production build locally |
| `npm run lint` | `eslint .` | Lint TypeScript, tests and JS config files |
| `npm run format` | `prettier --write .` | Format frontend files |
| `npm run format:check` | `prettier --check .` | Verify Prettier formatting |
| `npm run typecheck` | `tsc -b` | Strict TypeScript check for app, tests and Vite config |
| `npm test` | `vitest run` | Run unit/component tests once |

`npm run test:e2e` is intentionally not defined yet; Playwright and the E2E script arrive with the E2E tests in T16.

### Current frontend behavior

- `App` resolves `VITE_DATA_MODE` and wraps routes in `ThemeProvider`. In mock mode it composes `ToastProvider` and `DataProvider` (TanStack Query client + typed services context); in `api` or invalid mode it renders a clear `DataModeNotice` instead of the shell. The route map redirects `/` to `/overview` and provides workspace pages (`/overview`, `/my-work`, `/projects`, `/calendar`, `/team`, `/insights`, `/activity`, `/notifications`, `/settings`), project routes (`/projects/:projectId/{summary,board,list,timeline,activity}` with `/projects/:projectId` redirecting to `summary`), `/forbidden`, a catch-all not-found layout inside the shell, and the T03 preview at `/design`.
- The responsive shell has an expanded `264px` sidebar at `lg+`, a `72px` icon rail at `md`–`lg`, and a native `<dialog>` mobile drawer below `md`. The sticky header carries the mobile menu trigger, responsive breadcrumbs, visible mock-mode control, search trigger (`Ctrl+K` / `Cmd+K`), Create button and notification link. Project routes add project view tabs and project context in the side navigation. Shell pages are intentionally honest preview scaffolds: project names are derived from the URL until T07 product views consume mock data.
- **Typed mock domain and service adapter (T05):** `src/types/domain.ts` and `src/types/services.ts` define entities, role/priority/activity types, service contracts, request options and structured errors. Deterministic fixtures in `src/mocks/fixtures/` provide 10 users, 2 independent workspaces (`Northstar Studio`, `Cedar Field Co.`), 10 memberships spanning owner/admin/project manager/member/viewer, 7 projects, 35 default stages, 37 tasks with subtasks/dependencies, 23 time entries, and comments/attachments/notifications/activity/invitations. The async mock adapter (`src/mocks/`) supports session/workspace reads, project and task CRUD with version checks, validation, role/project permissions, workspace isolation, persistence in `localStorage` key `tasknexus.mock-db.v1`, deterministic reset, configurable latency (150 ms default), abortable calls and scheduled request/mutation failure simulation. Pure helpers in `src/lib/calculations.ts`, `access.ts`, `dateOnly.ts` and `defaultStages.ts` compute completion, health, blocked work, effort and weekly workload for tests and later screens.
- **Data boundary and Query setup:** `resolveDataMode()` defaults blank/unset values to mock; mock mode creates a `QueryClient` with 30 s stale time, 5 min GC time, one retry for 5xx/retryable errors and no mutation retries. `api` mode renders an unavailable notice and `createServicesForMode('api')` throws `API_MODE_UNAVAILABLE` with zero network requests; unknown values show an invalid-mode notice. Axios and real API calls do not exist.
- **Mock mode labeling and controls:** the header shows `Mock mode` (`Mock` compact label below 480 px) opening an accessible native dialog to switch identity across both demo workspaces/roles and reset fixtures with confirm/cancel. The workspace context card shows the active mock workspace, user and role (sidebar at `lg+`, mobile drawer below `md`); the shell notes that demo data is saved in this browser. Identity switches/resets update the session query, remove workspace-scoped queries and persist across reload.
- Theme control is shared by the shell and `/design`: `light`, `dark` and `system` preferences persist in `localStorage` under `tasknexus.theme`, follow system color-scheme changes, and set `data-theme` on `<html>`. The Create button opens an honest shell-preview dialog rather than a nonfunctional creation flow.
- The search/command overlay is an accessible native `<dialog>` combobox/listbox that filters workspace pages, project views, appearance commands and the design preview. It supports arrow keys, Enter, Escape, result count/empty state, active-option scrolling and the global `Ctrl/Cmd+K` shortcut.
- Tailwind CSS v4 is loaded through `@tailwindcss/vite` and `@import 'tailwindcss'` in `src/styles/index.css`. Semantic tokens live in `@theme` (light defaults) with `[data-theme='dark']` overrides: colors, type ramp, breakpoints, radii, restrained shadows, focus rings, motion tokens and reduced-motion behavior.
- Shared primitives live in `src/components/`: `Button`, `Field`, `Input`, `Select`, `StatusIndicator`, `Card`, `Skeleton`, `Dialog`, `ToastProvider`, `toast-context`, and the theme controls `ThemeProvider`, `ThemeSwitcher`, `theme-context`. `useServices`, `useTheme` and `useToast` live in `src/hooks/`; session hooks live in `src/features/session/`, mock controls in `src/features/mock/`, data providers in `src/app/providers/`, and shell modules in `src/app/shell/`.
- Icons use Lucide React (ISC): 18px inline/control icons and 20px emphasis/navigation icons. Decorative icons are `aria-hidden`; icon-only buttons always carry an accessible label.
- Brand direction: a two-tone text wordmark (`Task` in ink, `Nexus` in the accent) over the system sans stack, with a quiet neutral canvas and one cobalt accent. Native UI/CSS covers all foundation needs; no media files are required. The assessment and optional candidates are recorded in `plan/asset-requests.md`. `index.html` uses an empty data URI favicon placeholder to avoid a missing-icon request; a real favicon remains an optional brand asset.
- `@` is aliased to `frontend/src` in both Vite/Vitest and TypeScript.
- Default Vite demonstration files and assets were not kept.

## Environment variables

| Variable | Values | Default in `.env.example` | Notes |
| --- | --- | --- | --- |
| `VITE_DATA_MODE` | `mock` \| `api` | `mock` | Build-time data-source switch. Empty/unset defaults to `mock`; Phase A uses the typed local mock adapter. `api` is reserved for later backend integration and currently shows a clear unavailable notice without making any network request. Unknown values show an invalid-mode notice. |

`frontend/.env.example` contains no secrets. Local `.env` files are ignored by Git, while `.env.example` stays tracked.

## Mock mode and backend separation

TaskNexus follows a strict frontend-first sequence:

1. Phase A builds the complete responsive UI and interactions against typed local mocks with no backend services.
2. Gate A (T16) requires explicit user approval of the frontend.
3. Only then is the independent `backend/` package created (T17) and later connected.

The T05 mock adapter is browser-local demo infrastructure, not simulated server persistence: changes live under `tasknexus.mock-db.v1` in `localStorage`, reset restores the deterministic fixtures and default owner session, and no credentials or secrets are involved. No backend folder, Express installation, database, Docker configuration, cloud service, real authentication or API calls exist in this repository. The frontend runs independently with `npm run dev`.

## Testing and quality

- `frontend/tests/setup.ts` registers `@testing-library/jest-dom` matchers and cleans up the DOM after each test.
- `frontend/tests/smoke.test.tsx` (2 tests) verifies `/` redirects to the shell overview and `/design` still renders the design-system preview.
- `frontend/tests/design-system.test.tsx` (7 tests) covers loading buttons, field hint/error associations, selects, status icons, skeleton/card variants, toasts and dialog open/close behavior (native dialog methods are polyfilled in jsdom).
- `frontend/tests/shell.test.tsx` (9 tests) covers workspace/project navigation, active states and breadcrumbs, mobile drawer navigation, search overlay keyboard flow and appearance commands, theme persistence/system resolution, Create preview dialog and forbidden/not-found layouts.
- **T05 tests (20 tests across 5 files):** `mock-domain.test.ts` (6) verifies fixture integrity/determinism, completion, project health states/reasons, blocked work, task effort and weekly workload against the fixtures; `mock-services.test.ts` (4) verifies session/identity switching persistence, project/task CRUD across refresh, deterministic reset, role permissions, workspace isolation, validation and version conflicts; `mock-resilience.test.ts` (4) verifies latency/abort/runtime info, request/mutation failure simulation without persistence corruption, reset clearing failures and corrupt/incompatible storage fallback; `data-mode.test.tsx` (5) verifies mode resolution, `api`-mode no-fetch boundary, query keys/retry defaults and data-mode notices; `mock-ui.test.tsx` (1) verifies the visible mock label, identity switch, reset confirmation, persisted reload state and session card updates.
- Current checks passing: format check, lint, typecheck, **38 tests across 8 files**, production build, `npm ls --depth=0` clean (26 direct dependencies) and `npm audit --audit-level=high` reporting 0 vulnerabilities.
- T03 contrast check against the actual CSS tokens: all text pairings meet 4.5:1 (minimum 4.77:1 light / 5.86:1 dark) and all control/focus non-text pairings meet 3:1 (minimum 4.44:1 light / 4.64:1 dark).
- T03 headless Chrome preview check passed 28/28 checks; T04 headless Chrome shell verification passed 59/59 checks at 360/390/768/1024/1440/1920px; **T05 headless Chrome verification passed 72/72 checks at the same widths**: visible `Mock`/`Mock mode` labeling with no header overlap, mock dialog fit/internal scrolling at mobile and desktop, workspace context/session card in sidebar and drawer, role switch + reload persistence, reset confirm/cancel and deterministic fixture restoration, Cedar workspace switch, zero fetch/API/non-local requests, zero HTTP errors and zero console errors. Playwright E2E remains scheduled for T16.
- ESLint uses a flat config with type-aware `typescript-eslint` recommended rules, React Hooks and React Refresh rules, and `eslint-config-prettier` last.
- Prettier uses no semicolons, single quotes, trailing commas, a 100-character width and LF line endings.
- Strict TypeScript includes `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `forceConsistentCasingInFileNames`, unused checks, `verbatimModuleSyntax`, `erasableSyntaxOnly` and project references for app/tests and Vite config.

## Planning documents

- `plan/prd.md` — product requirements
- `plan/architecture.md` — system architecture and repository layout
- `plan/design.md` — UI/UX and visual design specification
- `plan/rule.md` — engineering and agent rules
- `plan/task.md` — ordered development roadmap
- `plan/todo.md` — progress checklist
- `plan/memory.md` — living project context and task history
- `plan/asset-requests.md` — media assessment and requests (T03 assessment complete; no required assets or open requests)
