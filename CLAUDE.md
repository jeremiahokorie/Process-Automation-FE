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
- `npm test`: Vitest, for `src/**/*.test.ts`; use `npx vitest run <path>` for one file. There is no DOM environment, so test logic, not components.

Typecheck and lint both had many existing errors as of December 2026 (so `npm run build` fails at `tsc -b`); compare against the baseline and check that you add none.

The Husky pre-commit hook runs `lint-staged` (Prettier and ESLint on staged `src/**/*.tsx`), so ESLint errors in any staged `.tsx` file block the commit.

## Environment and API URLs

- `src/@config/index.ts` sets `baseUrl` from `VITE_SHW_LOCALHOST_BASE_URL`, **not** `VITE_SHW_BASE_URL`. Only the git-ignored `.env.local` defines it (as `/api`); without it, requests have no base URL.
- In dev, Vite proxies `/api/*` to `http://localhost:8082` and strips that first `/api`.
- Hook URLs are therefore backend paths. Some backend routes start with `/api` (`/api/environment/...`, `/api/land/...`) and others don't (`/auth/...`, `/business/...`). Match the backend route exactly; don't "normalise" the prefix.

## Architecture

Code is organised by domain across parallel folders: `src/api/<domain>` (TanStack Query hooks), `src/validations` (Zod schemas), and `src/pages/<domain>`. Types live in `src/types` or in `types.ts` beside the API hooks. `@/` maps to `src/`.

### HTTP and auth

- `src/lib/http-client.ts` exports two Axios clients: the default `AuthHTTP` (adds the bearer token; on a 401 refreshes and retries once) and the named `HTTP`, only for login, registration, and the local government and ward lists.
- `src/stores/user-store.ts` is the only Zustand store. It holds the session and persists it to localStorage. API data belongs in TanStack Query, not here.
- `use-login-user.ts` and `use-login-absin.ts` contain the same login handling: decode the JWT and write profile fields to both the store and separate localStorage keys. Change both together.
- Some API builds answer 403, not 401, when a token has expired, so the interceptor checks the token's `exp` as well. Login returns no refresh token, so an expired session goes to `/login`. `getPostLoginPath` sends users back only to `/payment/*` and `/reports` URLs; everyone else goes to `/dashboard`.
- `mustChangePassword` (from login, or a 403 with `code: "PASSWORD_CHANGE_REQUIRED"`) is kept in the store. While it is set, `ProtectedRoute` sends every page to `/new-password`, because the API refuses everything else.
- Users edit their own profile on `/profile` (the same `UserForm` as Manage Users). A ward leader or representative who is not a super admin sees their local government and ward read-only, and the update still sends the current ids from the store; the API returns 403 if they change.
- Access follows **permissions, not role names**: `useAccess()` gives `can('INSP_R', ...)` (any one of them; super admins hold all), `canOpen(path)` and `isSuperAdmin`, the latter only for every approval (Inspection and Certificate of Occupancy), fees (`/revenue`), and changing users.
- `GLOBALADMIN` is above `SUPERADMIN`, and `isSuperAdmin` is true for it too, even without `SUPERADMIN` in its roles. Only `isGlobalAdmin` opens Roles and Permission and System Settings, gives or removes the two top roles (`canManageRole`), and edits or deletes a top admin's account (`canManageAccount`). Show roles with `roleLabels`, which lists a global admin who also keeps `SUPERADMIN` as "Global Admin" only. Officers may still review and reject. The store's `roles` and `permissions` start from the token, then `useGetMe()` replaces them from `GET /auth/me` on page load and the interceptor does so after a 403. A 403 does not sign the user out.

### Routes and role access

Adding a page can touch several places:

1. `src/routes/route-config.tsx`: the route, under the `PublicRoute` or `ProtectedRoute` layout.
2. `src/routes/access.ts`: the rule that opens the page. The sidebar, `AccessGuard` (which shows the no-access page) and the service cards all use it. **A page not listed there is open to everyone signed in**, so add every admin page. Citizens hold the `_R` permissions for their own records, so pages listing everyone's records must also need `INSP_R` (`staffWith`).
3. `src/routes/menu-list.tsx`: the sidebar entry. It shows to whoever may open the page; don't add role checks to `sidebar.tsx`.
4. `src/pages/GovernmentServices/constants/services-config.ts`: the card on the services hub, for citizen-facing services.

The `/auth/access/*` endpoints are for super admins, so do not call `useGetRoles()` or `useGetPermissions()` for others. Ward activity is the exception to permissions: the API checks the `WARD_LEADER`, `ADMIN` and `SUPERADMIN` roles.

### Management pages and the global modal

Admin CRUD pages typically use three files; `src/pages/mda` is the simplest example:

- `index.tsx` renders the table and modal side by side.
- `<domain>-table.tsx` defines the columns and renders `DataTableSSR` (server-side pagination, zero-based `pageIndex`).
- `<domain>-modal.tsx` is a React Hook Form + Zod create/edit form.

The table and modal communicate through `GlobalProvider` (`useGlobalProvider()`), not props. The table calls `onModalOpen(EntityType.X)` or `onEdit({ data, entity })`; the modal opens when `isModalOpen && entity === EntityType.X` and reads `formData` and `isEdit`. A new modal needs its own `EntityType` value in `src/types/enum.ts`.

Most list endpoints take only `page` and `size`, with no search or status filter; the land lists aren't paged at all, and only health and education accept `status`. Tables give `DataTableSSR` a `setSearchText` and a `StatusFilter` toolbar, with state from `useTableFilters`, and get their rows from one of these:

- `useFilteredList` for paged APIs: while a filter is on, it loads every record once and filters in the browser.
- `useListFilter` for plain lists.

### Payments and approval

- Flow: submit a form, `/payment/:trackingReference` (summary), Paystack, `/payment/callback`. After a successful submission, forms call `useGoToPayment()` with the response body; `usePayNow()` starts or resumes a payment.
- Only the API decides whether something is paid. Never send an amount with an application, and never treat the redirect from Paystack as proof.
- `paymentStatus: null` means no online payment is needed, so it is neither paid nor unpaid.
- Every paid application type is reviewed and approved on `/inspection` with `PUT /inspection/{id}/status`. `/inspection/:id/review` is the summary officers read before deciding: every submitted field, the documents and the history, from `GET /inspection/{id}/review`. On a server without that endpoint (404), it shows only what the review list has. Other tables link there with `ReviewLink`. Only super admins may approve.
- Permits for every type open through `useViewPermit()`.
- Use `getErrorMessage()` from `src/lib/api-error.ts` to show API errors.

### Commercial vehicle licences

Ministry of Transportation, in `src/pages/transport` (rules in `src/lib/vehicle-licence.ts`, schemas in `src/validations/vehicle-licence-schema.ts`). Citizens use `/vehicle-licence/*` (`TRN_R` reads, `TRN_W` applies and renews), and staff use `/vehicle-licences` (`INSP_R` and `TRN_R`). Decisions are on the licence page: officers mark it as reviewed, `TRN_A` rejects, and super admins approve.

- Apply and renew send a JSON `data` part plus one part per document, named by its id (`toMultipart`). Each document's check sits on its own field, because Zod skips a whole-form refinement when any field fails its type check.
- Licence responses carry `payment` only straight after apply or renew, so Pay elsewhere goes to My Applications. Inspection rows don't link back to the licence, so staff reach review through the inspection queue.
- The list API refuses `size` over 100, so `useGetVehicleLicences` loads every record for a search 100 at a time.

### Demand notices

Bills to a payer for liabilities, each with its legal basis; `CONSOLIDATED` (a CDN) bundles several MDAs or revenue items. Staff pages are `/demand-notices/*` (`DN_R` reads, `DN_W` prepares), decisions are on `/approvals/demand-notices` (super admins), and payers use `/my-demand-notices/:noticeNumber`.

- Buttons come from the notice's `actions` array, never from the status. After a step, show the notice the API returns (`use-notice-step.ts`); don't predict the next status.
- Nobody decides on their own work. The UI disables Approve and Reject when `createdBy`, a `SUBMITTED` history entry or `requestedBy` matches the signed-in user's name (`isOwnWork`); the API refuses with 403 anyway.
- Payments use the application Paystack flow. The callback sends `serviceType === "DEMAND_NOTICE"` back to the notice; there `trackingReference` is the notice number.
- Rules, labels, limits and the enforcement blocker messages are in `src/lib/demand-notices.ts`, and the schemas are in `src/validations/demand-notice-schema.ts`.

### Files and reports

- Fetch every PDF, spreadsheet or CSV with `openFile` / `downloadFile` from `src/lib/download-utils.ts`, run through `useFileAction()`. The API needs the auth header, so plain links and `window.open(apiUrl)` fail.
- `permitAvailable` from the tracking endpoints decides whether a permit is offered (`PermitActions`), not the status.
- The tracking details response has no `timeline`. The applicant's stages (submitted, payment, documents reviewed, inspection completed, permit issued) are worked out in `src/lib/application-progress.ts` from `status`, `currentStage`, `paymentStatus`, the permit fields and `history`. The list has no history, so it never guesses where a rejection happened.
- "Pending on" for global admins (`pendingOn` in `src/lib/approval-pipeline.ts`) is the officer in `assignedTo` while under review. Otherwise it is everyone whose role grants `INSP_W` or `INSP_A`, or the super and global admins for final approval: the API assigns no one.
- `/permits` lists every issued permit from `GET /api/permits`. Officers (`INSP_W`/`INSP_A`) flag one; only super admins dismiss flags, suspend, reinstate or revoke, and revoking is final. Tracking responses carry `permitStatus` and `permitStatusReason` so applicants see why their permit was withdrawn.
- `/reports` is one page for everyone. The API decides whose records are included; `can('REPORT_GEN')` only picks the menu entry, sources and filters. Sources and their statuses are in `src/pages/reporting/report-filters.ts`.
- The report URL holds the last generated filters, and downloads use those, not the unsaved form.
- Global admins decide paid, undecided applications on `/approvals/pending` (`src/pages/pending-approvals`). The list, its order and the counts come from `GET /inspection/pending-approval` and `/summary`, so don't filter or sort again. An override is `POST /inspection/{id}/override` with a decision and a reason, in one step without officer review, and it exists only on that page: don't add it to `PUT /inspection/{id}/status`. Waiting time is `stageEnteredAt`, falling back to `createdAt`, and a request is flagged after `DELAY_DAYS` (`src/lib/approval-pipeline.ts`). Staff views show `OverriddenBadge` and `OverrideDetails` from `src/components/approval/override-info.tsx`.
- The dashboard has no payments endpoint of its own. Its transaction totals (today, this month, all time) are the `PAYMENTS` report preview's "Total received" for each date range, shown only to super admins and admins with `REPORT_GEN`, because without it the API counts only the user's own payments. A citizen's application counts come from `GET /api/tracking/summary` (`statusCounts`).

### API hook conventions

- One default-exported hook per file: `use-get-<resource>.ts` or `use-mutate-<resource>.ts`. Health and education instead group named hooks in `hooks.ts`.
- Mutation hooks that both create and update take `{ requestPayload, requestMethod, id }` and switch on `RequestMethod`.
- Toasts, cache invalidation and closing the modal usually happen in the calling component's `mutate(..., { onSuccess, onError })`, not in the hook.
- Query keys belong in the `QueryKeys` enum in `src/api/query-keys.ts`. Health, education, revenue, tracking and verification use string literals instead, so search for the literal when invalidating those.

### Forms

Use the inputs in `src/components/ui/forms`, which take React Hook Form's `control` and `name`. Schemas use Zod; Yup is installed but unused.

React Hook Form 7.54's `useForm()` returns a new object whenever the form state changes. Never list that whole object in an effect's dependencies: list its functions (`reset`, `setValue`, `control`) instead. An effect that calls `reset()` with the form object as a dependency re-renders without end and freezes the page.

Every application form ends, just above its submit button, with `<ApplicationDeclaration control={control} />` (`src/components/declaration`): a required description and the declaration checkbox. Spread `declarationFields` (`src/validations/declaration-schema.ts`) into the schema and `DECLARATION_DEFAULTS` into `defaultValues`. Disable submit until `useGetDeclaration()` succeeds, since the text comes from `GET /api/declaration`, and call `showDeclarationError(err, setError)` on a failed submit. JSON bodies carry `description` and `declarationAccepted`; multipart forms add them with `appendDeclaration`. Show a saved description with `DescriptionText`, which shows "Not provided" for older applications.

Business registration requires a local government area, a ward in it, and a category from `GET /business/categories`. Admins with `SYS_CFG` manage the categories on `/business-categories`, so never hardcode them. Businesses registered earlier have `null` for all three; show "Not recorded".

The business, school, lesson centre and health facility forms require an LGA and ward; research approval takes them optionally (both or neither). All use `LocationFields` / `LocationSection` from `src/components/location`, with the rules and `formatLocation` in `src/lib/location.ts`. Education and health applications made earlier have `null` location fields; lists show "—".

### Branding and system settings

The application name, tagline, logo and favicon come from `GET /api/settings/branding` (public), through `useBranding()`, which fills in defaults from `src/lib/branding.ts`. Don't hardcode the name or `/abia_logo.png` in pages. `BrandingEffects` keeps the tab title and favicon in step. Global admins change branding, the signatures on permits and licences, and the Paystack keys and URLs on `/system-settings`. Signatures are per deciding authority (`GET /api/settings/signatories`); the server draws them on the PDFs, and their images need the token (`useAuthImage`). The API never returns the saved secret key, only `secretKeySet` and `secretKeyHint`.
