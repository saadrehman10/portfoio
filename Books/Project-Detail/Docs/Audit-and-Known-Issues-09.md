# Audit and Known Issues

## Critical

1. **Contact form is non-functional**
   - The form only sets local success state.
   - It does not call an API, email service, or persistence function.

2. **CMS persistence may be non-durable**
   - Configuration, projects, media visibility, and custom projects use JSON files.
   - Serverless deployment or process restart behavior can discard local changes.

## Important

- Automated tests are absent.
- Admin login has no rate limiting.
- JSON writes have no locking or conflict protection.
- Deploy endpoint can run a destructive reset/clean script.
- Full Playwright browser coverage was deferred.
- The asset preparer silently skips files above 100 MB.

## Positive Findings

- Project media references currently resolve.
- Git working state was clean during audit.
- Admin mutations use session authorization.
- Public routes are revalidated after CMS changes.
- Secrets are excluded from source control.
