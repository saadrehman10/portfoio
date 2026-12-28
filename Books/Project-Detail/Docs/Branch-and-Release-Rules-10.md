# Branch and Release Rules

## Permanent Branches

- `development`: daily implementation.
- `production`: live deployable code.

Do not create additional permanent branches. Delete short-lived branches after merge.

## Release Flow

1. Implement and test on `development`.
2. Open a pull request from `development` to `production`.
3. Review the diff and verify the production build.
4. Merge to `production`.
5. Confirm the deploy workflow or PM2 deployment.
6. Run a health check on the public homepage and key routes.

## Safety

- Never force-push `production` unless intentionally recovering from a known broken deployment.
- Never commit credentials.
- Never run the production deploy script unless the branch and environment are known.
