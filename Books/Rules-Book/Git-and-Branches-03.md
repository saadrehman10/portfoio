# Git and Branch Rules

- Permanent branches are `development` and `production`.
- Delete short-lived branches after merge.
- Open a reviewed PR before production deployment.
- Never force-push `production` without a recovery purpose.
- Do not commit secrets or environment files.
- Do not commit generated build output or `web/public/assets/`.
