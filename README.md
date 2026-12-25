# TaskNexus

**Connect teams. Manage work. Deliver results.**

TaskNexus is a collaborative project execution and workflow management SaaS for students, freelancers, startups and software teams. The product is intended to give teams one place to plan projects, coordinate work, understand capacity, track time and surface delivery risks.

## Status

Phase 0 (repository and frontend initialization) and the first Phase A foundation task are complete.

- [x] T01 — Inspect repository and establish tracking
- [x] T02 — Initialize frontend toolchain
- [x] T03 — Design foundation and media assessment
- [ ] T04 — Responsive application shell and navigation (next, pending approval)

The frontend toolchain and design foundation are in place: the `/` route currently renders the T03 design-system preview with light/dark tokens, typography, spacing, shared primitives and feedback patterns. The responsive application shell begins in T04, mock data in T05 and product screens after that. No backend has been started.

The ordered roadmap is in `plan/task.md`, the live checklist is `plan/todo.md` and the full project state is recorded in `plan/memory.md`.

## Repository layout

```text
TaskNexus/
├── frontend/                  # React + TypeScript + Vite application
│   ├── public/                # Direct public URL assets only (when required)
│   ├── src/
│   │   ├── app/               # Router, entry composition, T03 design-system preview
│   │   ├── assets/            # Imported UI assets (images, logos, fonts, videos, illustrations)
│   │   ├── components/        # Shared accessible UI primitives
│   │   ├── features/          # Domain modules (auth, projects, tasks, etc.)
│   │   ├── hooks/             # Shared React hooks (useToast)
│   │   ├── lib/               # API client, query client, reusable utilities
│   │   ├── mocks/             # Fixtures and mock adapters
│   │   ├── stores/
│   │   ├── styles/            # Global styles and design tokens
│   │   ├── types/             # Shared TypeScript types
│   │   └── main.tsx
│   ├── tests/                 # Vitest setup and automated tests
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── plan/                      # Approved planning documents and generated tracking files
├── .gitignore
└── README.md
```

Remaining empty architecture folders (`public/`, `src/assets/`, `src/features/`, `src/mocks/`, `src/stores/`) contain a `.gitkeep` so the approved structure is preserved in Git. All frontend-related assets stay inside `frontend/`: use `frontend/src/assets/` for imported UI assets and `frontend/public/` only when an asset specifically requires direct public URL access. Asset subfolders are not created in advance; required files are requested in `plan/asset-requests.md` and supplied by the user inside `frontend/`. Never create a root-level `assets/` directory. The backend will live in a separate root `backend/` directory with its own manifest only after Gate A approval.

## Technology stack

### Installed frontend toolchain

| Area | Technology | Version |
| --- | --- | --- |
| UI | React / React DOM | 19.3.1 |
| Language | TypeScript | 6.0.3 |
| Build tool | Vite | 8.4.6 |
| React plugin | `@vitejs/plugin-react` | 6.4.0 |
| Routing | React Router (`react-router-dom`) | 7.18.8 |
| Icons | Lucide React (`lucide-react`, ISC) | 1.96.0 |
| Styling | Tailwind CSS + `@tailwindcss/vite` | 4.3.5 |
| Linting | ESLint / `@eslint/js` / `typescript-eslint` | 10.17.0 / 10.0.1 / 8.77.0 |
| Formatting | Prettier / `eslint-config-prettier` | 3.10.3 / 10.2.0 |
| Testing | Vitest / jsdom | 5.1.2 / 31.3.0 |
| Component testing | React Testing Library / jest-dom | 16.3.3 / 8.0.0 |

TypeScript is pinned to the compatible `~6.0.3` line because `typescript-eslint` 8.77.0 supports TypeScript `<6.1.0`. Frontend versions are locked in `frontend/package-lock.json`.

### Planned for later tasks (not installed yet)

- **Frontend data and interaction (T05+):** Zustand, TanStack Query, Axios, React Hook Form, Zod, dnd-kit, Chart.js.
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

- The Vite entry mounts a React Router provider with a single base route (`/`) that currently renders the T03 design-system preview inside `ToastProvider`. It is a review surface, not the product shell.
- The preview lets you toggle light/dark themes; inspect the color tokens, type ramp, spacing, shape, breakpoints and motion policy; and exercise buttons, form controls, status indicators, cards, skeletons, dialogs and toasts.
- Tailwind CSS v4 is loaded through `@tailwindcss/vite` and `@import 'tailwindcss'` in `src/styles/index.css`. Semantic tokens live in `@theme` (light defaults) with `[data-theme='dark']` overrides: colors, type ramp, breakpoints, radii, restrained shadows, focus rings and reduced-motion behavior. The preview theme toggle updates `data-theme` on `<html>`; the real app shell theme control arrives in T04.
- Shared primitives live in `src/components/`: `Button`, `Field`, `Input`, `Select`, `StatusIndicator`, `Card`, `Skeleton`, `Dialog`, `ToastProvider` and `toast-context`. `useToast` lives in `src/hooks/`; `cn` and `getFieldDescribedBy` live in `src/lib/`.
- Icons use Lucide React (ISC): 18px inline/control icons and 20px emphasis/navigation icons. Decorative icons are `aria-hidden`; icon-only buttons always carry an accessible label.
- Brand direction: a two-tone text wordmark (`Task` in ink, `Nexus` in the accent) over the system sans stack, with a quiet neutral canvas and one cobalt accent. Native UI/CSS covers all foundation needs; no media files are required. The assessment and optional candidates are recorded in `plan/asset-requests.md`. `index.html` uses an empty data URI favicon placeholder to avoid a missing-icon request; a real favicon remains an optional brand asset.
- `@` is aliased to `frontend/src` in both Vite/Vitest and TypeScript.
- Default Vite demonstration files and assets were not kept.

## Environment variables

| Variable | Values | Default in `.env.example` | Notes |
| --- | --- | --- | --- |
| `VITE_DATA_MODE` | `mock` \| `api` | `mock` | Build-time data-source switch reserved by the architecture. Phase A uses `mock`; the mock adapter boundary is implemented in T05 and `api` mode only after frontend approval and backend integration. |

`frontend/.env.example` contains no secrets. Local `.env` files are ignored by Git, while `.env.example` stays tracked.

## Mock mode and backend separation

TaskNexus follows a strict frontend-first sequence:

1. Phase A builds the complete responsive UI and interactions against typed local mocks with no backend services.
2. Gate A (T16) requires explicit user approval of the frontend.
3. Only then is the independent `backend/` package created (T17) and later connected.

No backend folder, Express installation, database, Docker configuration, cloud service, real authentication or API calls exist in this repository. The frontend runs independently with `npm run dev`.

## Testing and quality

- `frontend/tests/setup.ts` registers `@testing-library/jest-dom` matchers and cleans up the DOM after each test.
- `frontend/tests/smoke.test.tsx` verifies the base route renders the design-system preview.
- `frontend/tests/design-system.test.tsx` covers loading buttons, field hint/error associations, selects, status icons, skeleton/card variants, toasts and dialog open/close behavior (native dialog methods are polyfilled in jsdom).
- Current checks passing: lint, format check, typecheck, 8 tests across 2 files and production build.
- T03 contrast check against the actual CSS tokens: all text pairings meet 4.5:1 (minimum 4.77:1 light / 5.86:1 dark) and all control/focus non-text pairings meet 3:1 (minimum 4.44:1 light / 4.64:1 dark).
- T03 headless Chrome preview check passed all 28 checks at 360/390/768/1024/1440/1920px: no horizontal overflow, light/dark tokens, immediate keyboard focus outline, dialog trap/Escape/focus restoration, toast roles/dismissal and reduced-motion behavior. Playwright E2E remains scheduled for T16.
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
