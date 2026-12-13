# Technical Architecture

## Stack

- Next.js 16.4.3
- React 19.3.0
- React DOM 19.3.0
- TypeScript
- Three.js
- React Three Fiber
- React Three Drei
- ESLint 9

## Source Layout

| Area | Location |
|---|---|
| Public and admin routes | `web/app/` |
| Public components | `web/components/` |
| Admin components | `web/components/admin/` |
| Home components | `web/components/home/` |
| Three.js viewer | `web/components/viewer/` |
| CMS and domain helpers | `web/lib/` |
| Local JSON stores | `web/data/` |
| Asset source | `Assets/` |
| Deployment scripts | `scripts/` |

## Key Runtime Paths

- `/` renders the configurable homepage.
- `/work` renders the work gallery.
- `/work/[slug]` renders an individual project case study.
- `/admin` and `/admin/(secure)` provide the CMS interface.
- `/api/admin/*` provides authenticated mutations and deployment operations.

## Project Resolution

Bundled projects come from `web/lib/projects.json`. Custom projects can be appended from `web/data/custom-projects.json`. Project overrides are applied through `web/lib/project-overrides.ts` and `web/lib/published-projects.ts`.
