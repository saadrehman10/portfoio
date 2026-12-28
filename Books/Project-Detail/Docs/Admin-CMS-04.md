# Admin and CMS

## Authentication

The admin CMS uses an HMAC-signed HTTP-only session cookie. Credentials come from environment variables:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`
- `DEPLOY_HOOK_SECRET` for the deploy endpoint

Do not commit credentials or `.env.local`.

## CMS Areas

- Projects: visibility, category, cover, media, summaries, titles, reviews, and case-study copy.
- Work: category order, subcategory order, project rank, hero copy, and lead projects.
- Homepage: hero, featured projects, process, expertise, reviews, about, and final CTA.
- Pages: About, Services, Experience, and Contact.
- Media: public media visibility.
- Global: theme and site settings.

## Draft and Publish Model

Site configuration supports a draft file and publish/rollback flow.

- Draft: `web/data/site-config.draft.json`
- Published: `web/data/site-config.json`
- Previous published version: `web/data/site-config.previous.json`

Project overrides remain more immediate and are stored in `web/data/project-overrides.json`.
