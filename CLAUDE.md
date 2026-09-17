# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- Install dependencies: `npm install`
- Run development server: `npm run dev`
- Build project: `npm run build`
- Lint code: `npm run lint`
- Preview production build: `npm run preview`

## Architecture Overview

This is a React + TypeScript + Vite application, using Tailwind CSS for styling and a domain-driven structure for pages and API calls.

### Project Structure
- `src/api`: Modular API layer organized by domain (e.g., `land`, `users`, `authentication`). Contains TanStack Query hooks for data fetching and mutations.
- `src/pages`: Domain-specific page components mirroring the `src/api` structure.
- `src/components`: 
    - `ui`: Generic, reusable UI components (shadcn/ui).
    - `form-stepper`, `formfields`, `upload`: Specialized shared components for complex forms and file handling.
- `src/layout`: Page layouts and wrapper components.
- `src/routes`: Routing configuration and rendering logic.
- `src/stores`: Global state management using Zustand.
- `src/providers`: Application-wide context providers.
- `src/hooks`: Shared custom React hooks.
- `src/types`: TypeScript type definitions.
- `src/validations`: Form validation schemas using Zod and Yup.
- `src/lib`: Shared utilities, including the `http-client` (Axios instance with interceptors).
- `src/@config`: Centralized application configuration and environment variable mappings.
- `src/@plugin`: Custom build/development plugins.
- `src/assets`: Static assets, including icons and fonts.

### Technical Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Radix UI / shadcn/ui
- **State Management**: Zustand (Client state) & TanStack Query (Server state)
- **Routing**: React Router DOM
- **Form Handling**: React Hook Form + Zod / Yup
- **HTTP Client**: Axios
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Tables**: TanStack Table
- **Notifications**: Sonner
- **Date Handling**: date-fns, moment, react-datepicker
