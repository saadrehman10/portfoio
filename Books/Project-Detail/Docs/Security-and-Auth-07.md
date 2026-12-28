# Security and Authentication

## Admin Authentication

Admin APIs must verify `isAdminSession()` before reading or changing protected data.

The session cookie is:

- HTTP-only
- Seven-day
- Signed with HMAC SHA-256
- Secure in production
- Same-site lax

## Required Deployment Secrets

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`
- `DEPLOY_HOOK_SECRET`

## Known Risks

- Login currently has no brute-force throttling or account lockout.
- The deploy endpoint is powerful and should remain inaccessible without a valid hook secret.
- CMS JSON persistence is local filesystem persistence, not durable database storage.
- Concurrent writes can race.
- CMS operations should validate, normalize, and size-limit request bodies.
