# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Abia State e-government portal: citizens apply for services (land, business, environmental permits, health, education, Abia ID), and MDA staff review and approve them. React 18 + TypeScript + Vite + Tailwind.

The code was adapted from a Bauchi State version, so names are mixed: the package is `bauchi-mda`, and `BASEPA`/`basepa` in code is the agency shown to users as "ASEPA". `ABSIN` is the Abia ID number.

## Commands

- `npm run dev`: Vite dev server
- `npm run build`: `tsc -b && vite build`
- `npm run lint`: ESLint on the whole repo; use `npx eslint <path>` for one file
- `npx tsc -p tsconfig.app.json --noEmit --incremental false`: typecheck only. Avoid bare `tsc -b` for checks, because it rewrites the tracked `tsconfig.app.tsbuildinfo`.
- `npx prettier --write <path>`: there is no `format` script

There is no test runner. Typecheck and lint both had many existing errors as of December 2026 (so `npm run build` fails at `tsc -b`); compare against the baseline and check that you add none.

The Husky pre-commit hook runs `lint-staged` (Prettier and ESLint on staged `src/**/*.tsx`), so ESLint errors in any staged `.tsx` file block the commit.

## Environment and API URLs

- `src/@config/index.ts` sets `baseUrl` from `VITE_SHW_LOCALHOST_BASE_URL`, **not** `VITE_SHW_BASE_URL`. Only the git-ignored `.env.local` defines it (as `/api`); without it, requests have no base URL.
- In dev, Vite proxies `/api/*` to `http://localhost:8082` and strips that first `/api`.
- Hook URLs are therefore backend paths. Some backend routes start with `/api` (`/api/environment/...`, `/api/land/...`) and others don't (`/auth/...`, `/business/...`). Match the backend route exactly; don't "normalise" the prefix.

## Architecture

Code is organised by domain across parallel folders: `src/api/<domain>` (TanStack Query hooks), `src/validations` (Zod schemas), and `src/pages/<domain>`. Types live in `src/types` or in `types.ts` beside the API hooks. `@/` maps to `src/`.

### HTTP and auth

- `src/lib/http-client.ts` exports two Axios clients: the default `AuthHTTP` (adds the bearer token; on a 401 refreshes and retries once) and the named `HTTP` (public endpoints such as login, register and verification).
- `src/stores/user-store.ts` is the only Zustand store. It holds the session and persists it to localStorage. API data belongs in TanStack Query, not here.
- `use-login-user.ts` and `use-login-absin.ts` contain the same login handling: decode the JWT, take the first role as `role`, and write profile fields to both the store and separate localStorage keys. Change both together.
- The API answers 403, not 401, when a token has expired, so the interceptor checks the token's `exp` as well. Login returns no refresh token, so an expired session goes to `/login`. `getPostLoginPath` sends users back only to `/payment/*` URLs; everyone else goes to `/dashboard`.
- For role checks use `useUserRoles()`, which reads every role in the token. The store's `role` is only the first one.

### Routes and role access

Adding a page can touch several places:

1. `src/routes/route-config.tsx`: the route, under the `PublicRoute` or `ProtectedRoute` layout.
2. `src/routes/protected-route.tsx`: role checks use hardcoded path prefixes. A new admin path is open to `USER` accounts until it is added here.
3. `src/routes/menu-list.tsx`: the sidebar entry. `src/components/sidebar.tsx` shows `USER` only the group titled "Users", and has its own role filter for the ward pages.
4. `src/pages/GovernmentServices/constants/services-config.ts`: the card on the services hub, for citizen-facing services.

### Management pages and the global modal

Admin CRUD pages typically use three files; `src/pages/mda` is the simplest example:

- `index.tsx` renders the table and modal side by side.
- `<domain>-table.tsx` defines the columns and renders `DataTableSSR` (server-side pagination, zero-based `pageIndex`).
- `<domain>-modal.tsx` is a React Hook Form + Zod create/edit form.

The table and modal communicate through `GlobalProvider` (`useGlobalProvider()`), not props. The table calls `onModalOpen(EntityType.X)` or `onEdit({ data, entity })`; the modal opens when `isModalOpen && entity === EntityType.X` and reads `formData` and `isEdit`. A new modal needs its own `EntityType` value in `src/types/enum.ts`.

### Payments and approval

- Flow: submit a form, `/payment/:trackingReference` (summary), Paystack, `/payment/callback`. After a successful submission, forms call `useGoToPayment()` with the response body; `usePayNow()` starts or resumes a payment.
- Only the API decides whether something is paid. Never send an amount with an application, and never treat the redirect from Paystack as proof.
- `paymentStatus: null` means no online payment is needed, so it is neither paid nor unpaid.
- Every paid application type is reviewed and approved on `/inspection` with `PUT /inspection/{id}/status`. Other tables link there with `ReviewLink`. Only super admins may approve.
- Permits for every type open through `useViewPermit()`.
- Use `getErrorMessage()` from `src/lib/api-error.ts` to show API errors.

### API hook conventions

- One default-exported hook per file: `use-get-<resource>.ts` or `use-mutate-<resource>.ts`. Health and education instead group named hooks in `hooks.ts`.
- Mutation hooks that both create and update take `{ requestPayload, requestMethod, id }` and switch on `RequestMethod`.
- Toasts, cache invalidation and closing the modal usually happen in the calling component's `mutate(..., { onSuccess, onError })`, not in the hook.
- Query keys belong in the `QueryKeys` enum in `src/api/query-keys.ts`. Health, education, revenue, tracking and verification use string literals instead, so search for the literal when invalidating those.

### Forms

Use the inputs in `src/components/ui/forms`, which take React Hook Form's `control` and `name`. Schemas use Zod; Yup is installed but unused.
