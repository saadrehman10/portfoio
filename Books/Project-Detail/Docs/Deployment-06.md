# Deployment

## Branches

There are two permanent branches:

- `development` - active implementation and feature work.
- `production` - deployable live state.

Short-lived branches should be deleted after merge.

## Vercel

Vercel uses the `web/` directory and `npm run vercel-build`.

The build command prepares assets and then runs `next build`.

## GitHub Actions

Pushing to `production` triggers `.github/workflows/deploy-production.yml`.

The workflow calls `/api/admin/deploy` using `DEPLOY_HOOK_URL` and `DEPLOY_HOOK_SECRET`.

## PM2 Host

The host deploy script:

1. Fetches and resets to `origin/production`.
2. Runs `npm ci`.
3. Prepares assets.
4. Builds the application.
5. Restarts `Saad-portfolio`.
6. Checks port `3001`.
