# Project Overview

The portfolio is a Next.js application for Saad ur Rehman in the `web/` directory.

## Purpose

- Present Unity, Unreal Engine, AI/ML, 3D, and XR work.
- Publish project case studies under `/work/[slug]`.
- Provide an authenticated admin interface for projects and site configuration.
- Preserve media and project URLs while allowing content administration.

## Main Areas

- Public pages: Home, Work, case studies, About, Services, Experience, Reviews, and Contact.
- Admin pages: Dashboard, Projects, Configuration, Media, Reviews, Analytics, Homepage, Services, About, and Settings.
- Data: JSON files in `web/data/`.
- Media source: `Assets/`.
- Deployment: Vercel and a PM2-managed production host.

## Inventory

- 59 projects are currently listed in `web/lib/projects.json`.
- 218 unique project media references resolve to assets.
- 222 source files are currently present under `Assets/`.
- 222 source files total approximately 190 MB.
- No asset reference is currently missing.
