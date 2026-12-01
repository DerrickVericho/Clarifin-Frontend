# AGENTS.md

Clarifin Frontend is the browser app for Clarifin: a landing page that explains the product,
Google sign-in, and filing upload for uploaders and admins. The backend lives in the sibling
repository `../Clarifin`; this app talks to it only over HTTP.

**Governing principle:** numbers never come from a language model, and never from the browser
either. The frontend displays the figures the API returns; it does not compute, round or derive
financial values. See `../Clarifin/docs/PRODUCT.md`.

**The owner is learning frontend.** When you introduce a concept, library or pattern for the
first time, explain it in two or three sentences in your reply: what it is, why it is used
here, and its closest backend equivalent. Keep that explanation out of code comments.

## Documents

| Document | Governs |
|---|---|
| `PLAN.md` | Phases, decisions, and what is done. Local only: git-ignored, like `docs/superpowers/` |
| `../Clarifin/docs/API.md` | The HTTP contract: endpoints, auth, CSRF, error envelope. Wins over anything here |
| `src/api/schema.d.ts` | Generated from the backend's OpenAPI; never edited by hand |
| `docs/DESIGN.md` | Tentative style guide: tokens, shared building blocks and style rules, not a catalogue of pages. Components use its tokens, never a hex value |

All project documents and agent rules, including this file, are working agreements. They change
when context and needs justify it. Update them alongside the code; never let code and documents
silently diverge.

## Commands

```bash
npm ci               # install exactly what package-lock.json pins
git config core.hooksPath .githooks   # once per clone: run typecheck, lint, test and build before each push
npm run dev          # dev server on http://localhost:5173; /api is rewritten to Nginx on :8080 in development only
npm run gen:api      # regenerate src/api/schema.d.ts from the backend's OpenAPI on :8080; rebuild its container first
npm run typecheck    # generate route types (next typegen), then tsc
npm run lint         # Biome: lint and format check
npm run format       # Biome: rewrite formatting
npm test             # Vitest, single run
npm run build        # standalone Node server in .next/standalone; pages that read no request data are prerendered
SENTRY_RELEASE=$(git rev-parse HEAD) docker compose up -d --build   # production container behind the backend's Nginx on :8080; start ../Clarifin's Compose first
```

The container build needs the file `secrets/sentry_auth_token` (git-ignored). With a token it uploads
source maps for the release; an empty file builds without them.

| Here | Backend equivalent |
|---|---|
| npm + `package-lock.json` | uv + `uv.lock` |
| `tsc` (strict) | mypy (strict) |
| Biome | ruff |
| Vitest | pytest |

## Backend contract

The app and the API share one origin through Nginx: `/api/` goes to the backend, every other
path to this app.

1. **Relative URLs only.** Call `/api/v1/...`. Never a host, a port, or an environment-specific
   base URL. There is no CORS.
2. **The session cookie is invisible.** It is `HttpOnly`. JavaScript never reads, stores or
   forwards a credential, and nothing auth-related goes into `localStorage`, `sessionStorage` or
   a readable cookie.
3. **Sign-in is a page navigation**: a plain link to
   `/api/v1/auth/google/login?next=<current path>`, never `fetch`. The backend returns to that
   path after sign-in, or to `/` when it is not a safe path on this site. A refused sign-in comes
   back to `/?login=failed`.
4. **Every write sends `X-Clarifin-CSRF: 1`.** Only `src/api/client.ts` adds it, and nothing else
   calls `fetch` directly.
5. **`GET /api/v1/auth/me` is the only source of who is signed in.** There, 401 means signed out,
   not an error. On any other endpoint, 401 means the session ended: offer sign-in again.
6. **Hiding UI by role is convenience, not security.** The backend enforces roles. The UI mirrors
   the backend's rule (upload: `admin` and `uploader`) and still handles 403.
7. **Errors arrive as `{"error": {"status_code", "code", "message", "details"?}}`.** Branch on
   `code`, never on `message`. Show `message` for statuses below 500; for 500 and above, show a
   generic message plus the response's `X-Request-ID`.
8. **Response types are generated, never hand-written.** When the backend contract changes, run
   `npm run gen:api` and let `tsc` show what broke.
9. **A missing or awkward endpoint is fixed in the backend**, not worked around here.

## Structure

```
src/
  app/                        routes only: layouts, pages, error, loading and not-found files; no fetch calls
  features/<x>/               components and hooks of one feature (auth, upload, landing)
    auth/                     sign-in link, the header's account corner, the failed sign-in notice
    upload/                   the upload page's gate, form and the header's Upload link
  api/                        client.ts, generated schema.d.ts, one module per backend feature
  ui/                         presentational components shared across features; no API calls
  instrumentation.ts          Sentry on the server: register() and onRequestError
  instrumentation-client.ts   Sentry in the browser
  sentry-options.ts           the Sentry options both share
```

Imports flow one way: `app → features → api, ui`. `ui` imports neither `features` nor `api`,
and `api` imports no components. Start a feature folder when the feature's second file appears.
`api/` stays outside `src/app/`, where a folder named `api` would read as the `/api` path Nginx
owns.

A component is a Server Component unless it needs state, effects, event handlers or browser APIs;
then its file starts with `"use client"`, kept as deep in the tree as possible.

## Code rules

1. **No issuer-specific logic.** Never hardcode or branch on a ticker, an issuer, or one filing's
   value. Tests may use the backend's sample filing.
2. **Strict TypeScript, no escape hatches.** No `any`, no `@ts-ignore` or `@ts-expect-error`, no
   `as` cast to silence the compiler, no non-null `!` on API data. A Biome suppression carries its
   reason on the same line.
3. **Financial values are display-only.** Money and quantities arrive as strings. Format them
   with `Intl.NumberFormat`, which formats a decimal string exactly. Never `Number()`,
   `parseFloat()` or do arithmetic on them.
4. **Server state lives in TanStack Query; UI state in `useState`.** Query keys are defined in the
   `api/` module that owns the endpoint. No global store until a real need appears.
5. **Never render HTML from data.** No `dangerouslySetInnerHTML`. Report prose, when it arrives,
   renders as text or through a sanitising Markdown renderer.
6. **Accessibility is part of done.** Semantic elements (`<button>` acts, `<a>` navigates, every
   input has a `<label>`), everything reachable by keyboard with a visible focus ring, and
   `prefers-reduced-motion` respected by every animation.
7. **Heavy code loads lazily.** A heavy library (a 3D scene, a chart library) loads only on the
   page that uses it, after the text has painted, with a static fallback.
8. **No secrets in the bundle.** Every `NEXT_PUBLIC_*` variable is inlined into the bundle at build
   time and ships to every visitor. The Sentry DSN is public by design; the Sentry auth token is a
   build secret and never `NEXT_PUBLIC_*`: it lives in `secrets/sentry_auth_token` and reaches the
   container build as a BuildKit secret, never as a build argument or in `.env`.
9. **One-line comment on every exported function**, saying its task. Design reasoning goes in
   `PLAN.md`.
10. **Minimal and cohesive.** No abstraction, wrapper or file without a current need. Use blank
    lines to separate logical steps, as in the backend.

## Testing

- Vitest with Testing Library. Query by what a user perceives (`getByRole`, `getByLabelText`),
  not by class names or test ids.
- A test sits next to the file it tests (`page.test.tsx` beside `page.tsx`). Next.js only routes
  its special file names, so test files never become pages or enter the build. Browser
  end-to-end tests, when Playwright arrives, go in a top-level `e2e/` folder.
- Vitest cannot render async Server Components; keep Server Components synchronous and data-free
  until Playwright arrives (PLAN Phase 6).
- Mock the network at the HTTP boundary with MSW, typing payloads with the generated schema.
  Never mock this app's own modules.
- `vitest.setup.ts` swaps jsdom's `FormData` and `File` for Node's, so uploads reach MSW.
- Every behaviour has a test: each state a component renders (loading, success, each error code
  it handles) and each branch in `api/`. A bug fix starts with a failing test that reproduces it.
- Never delete, skip or loosen a failing test to make the suite pass.

## Git

- Conventional Commits: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`.
- Commit each completed step. Never commit on `main`.
- Never commit `.env` or any secret. `src/api/schema.d.ts` is committed, so a build never needs a
  running backend.

## Definition of done

`typecheck`, `lint`, `test` and `build` all pass, the change works in the browser, and
`PLAN.md` is updated if a decision or phase changed.

## Working as an agent

**Tick plans as work lands.** A plan in `docs/superpowers/plans/` lists its tasks under
Progress and each task's steps as `- [ ]`. Tick a step (`- [x]`) in the same turn its result is
confirmed: the test failed or passed as the step says, the command printed what it should. Never
tick in a batch at the end, and never tick a step that was skipped, failed or only partly done;
leave it open and say why. A step the owner does (review, commit, a check in their own browser)
is ticked when the owner confirms it. A task is ticked under Progress once every step under it
is.

**Proceed without asking:** writing and editing code and tests, running the commands above,
fixing errors, refactoring that keeps behaviour unchanged.

**Stop and ask:**
- Creating or switching a branch: the owner does it.
- Adding or removing a dependency. Those listed in an approved phase of `PLAN.md` count as
  approved.
- Anything that needs a backend contract change, or code that disagrees with
  `../Clarifin/docs/API.md`.
- Changing how `src/api/client.ts` handles credentials, CSRF or errors.
- Irreversible or outward-facing actions: `git commit`, `git push`, editing the backend repository.

**Never:** commit secrets, keep a credential in browser storage, or edit `src/api/schema.d.ts`
by hand.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
