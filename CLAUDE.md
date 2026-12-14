# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- Install dependencies: `npm install`
- Run development server: `npm run dev`
- Build project: `npm run build`
- Lint code: `npm run lint`
- Preview production build: `npm run preview`
- Format code: `npm run format` (if configured via Prettier)

## Code Quality

- **Linting**: ESLint is used for static analysis (`npm run lint`).
- **Formatting**: Prettier is used for consistent code style.
- **Git Hooks**: Husky and `lint-staged` automatically run Prettier and ESLint on staged files before commits.

## Architecture Overview

This is a React + TypeScript + Vite application using Tailwind CSS, following a domain-driven structure.

### Project Structure
The codebase is organized by domain (e.g., `land`, `users`, `revenue`). A change in a domain typically spans:
`src/api/[domain]` $\rightarrow$ `src/types/[domain]` $\rightarrow$ `src/validations/[domain]` $\rightarrow$ `src/pages/[domain]`

- `src/api`: Modular API layer using **TanStack Query**.
    - **Query Hooks**: `use-get-[resource].ts`
    - **Mutation Hooks**: `use-mutate-[action].ts`
    - **Cache Management**: Use `src/api/query-keys.ts` to maintain consistent query keys for invalidation.
- `src/pages`: Domain-specific components mirroring the `src/api` structure.
- `src/components`: 
    - `ui`: Generic shadcn/ui components.
    - `ui/forms`: Specialized inputs (e.g., `floating-input`, `react-select`). Use these for all form-related data entry to maintain consistent UX.
    - `ui/table`: Custom DataTable implementations (CSR/SSR/Pagination).
    - `form-stepper`, `formfields`, `upload`: Shared complex flow components.
- `src/layout`: Page layouts and wrappers.
- `src/routes`: Centralized routing configuration using `route-config.tsx` and `route-renderer.tsx`.
- `src/stores`: Global client-side state using **Zustand**.
- `src/providers`: Application-wide context providers (Theme, Query, Toast).
- `src/hooks`: Shared custom React hooks.
- `src/types`: TypeScript type definitions.
- `src/validations`: Form validation schemas using **Zod** (preferred) and **Yup**. 
- `src/lib`: Shared utilities, including the `http-client` (Axios).
- `src/@config`: Centralized application configuration.
- `src/@plugin`: Custom build/development plugins.

### Technical Stack & State Patterns
- **Framework**: React 18 / Vite / TypeScript / Tailwind CSS
- **State Management**: 
    - **Server State**: **TanStack Query** (All API interactions and caching).
    - **Client State**: **Zustand** (Global UI state, e.g., user sessions).
- **Rule of Thumb**: If data comes from an API, it belongs in TanStack Query, NOT Zustand.
- **Form Handling**: React Hook Form + Zod.

## Common Implementation Patterns

### Adding a New API Feature
1. **Types**: Define interfaces in `src/types/` or a domain-specific type file.
2. **API Hook**: Create a hook in `src/api/[domain]/`.
    - **Queries**: Use `useQuery`. Define the key in `src/api/query-keys.ts`.
    - **Mutations**: Use `useMutation`. Implement `onSuccess` to invalidate related queries via `queryClient.invalidateQueries` using the keys from `query-keys.ts`.
3. **Validation**: Define a Zod schema in `src/validations/`.
4. **UI**: Implement the page in `src/pages/[domain]/` using `react-hook-form`.
5. **Routing**: Register the new page in `src/routes/route-config.tsx`.

### Implementing a Resource Management Page (The Trio Pattern)
Most management pages follow this 3-file structure:
1. **Main Page** (`src/pages/[domain]/index.tsx`): Layout and `DataTable` integration.
2. **Table Component** (`src/pages/[domain]/[domain]-table.tsx`): Table column definitions and data logic.
3. **Action Modal** (`src/pages/[domain]/[domain]-modal.tsx`): Create/Edit forms.

### Quick Reference Tasks
- **Add/Change Form Field**: Update Zod schema in `src/validations/` $\rightarrow$ Add input to `[domain]-modal.tsx` $\rightarrow$ Update API mutation in `src/api/[domain]/`.
- **Add Table Column**: Update `columns` definition in `[domain]-table.tsx`.
- **Global UI State**: Add a new slice to the appropriate store in `src/stores/`.
- **New Route**: Add entry to `route-config.tsx` $\rightarrow$ Map to the page component.
