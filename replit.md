# Workspace

## Overview

pnpm workspace monorepo using TypeScript. AI-powered Resume Search Platform for HR/Admin users.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **Auth**: JWT (stored in localStorage, injected via custom-fetch.ts)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server (auth, resumes, candidates, reports)
│   └── resume-search/      # React frontend (login, dashboard, upload, search, reports)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks (custom-fetch.ts injects JWT)
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
└── ...
```

## Application Features

### Pages
1. **Login/Signup** (`/login`, `/signup`) - JWT auth with email/password
2. **Dashboard** (`/`) - Stats, top skills chart, experience chart, quick search
3. **Resume Upload** (`/upload`) - Drag-and-drop file upload, auto-parsing, table view
4. **Search Results** (`/search`) - AI-scored candidate search with filters
5. **Candidate Details** (`/candidates/:id`) - Full profile, AI summary, interview questions
6. **Reports** (`/reports`) - Skills/experience/education charts, CSV/PDF export

### Demo Credentials
- Email: `demo@resumeai.com`
- Password: `demo1234`

## Database Schema

- `users` - HR/admin accounts (role: hr | admin)
- `resumes` - Parsed resume data with skills, experience, education, AI-generated content

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Auth

JWT tokens stored in `localStorage` as `resume_auth_token`. The `customFetch` in `lib/api-client-react/src/custom-fetch.ts` automatically injects the token into all API requests.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes:
- `GET /api/healthz` — health check
- `POST /api/auth/login` — login
- `POST /api/auth/signup` — signup
- `GET /api/auth/me` — current user
- `GET/POST /api/resumes` — list/upload resumes
- `GET/DELETE /api/resumes/:id` — get/delete resume
- `POST /api/candidates/search` — search candidates
- `GET /api/candidates/:id` — candidate details
- `POST /api/candidates/:id/shortlist` — shortlist
- `POST /api/candidates/:id/reject` — reject
- `GET /api/reports/stats` — dashboard stats
- `GET /api/reports/skills` — skills distribution
- `GET /api/reports/experience` — experience distribution
- `GET /api/reports/education` — education distribution
- `POST /api/reports/export` — export candidates

### `artifacts/resume-search` (`@workspace/resume-search`)

React + Vite frontend. Uses shadcn/ui components, Recharts for charts, React Query for data fetching.
