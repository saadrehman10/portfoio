# Security Rules

- Keep admin and deploy operations server-authorized.
- Use environment variables for credentials and secrets.
- Keep cookies HTTP-only and use secure cookies in production.
- Use timing-safe secret comparisons for deploy hooks.
- Rate-limit or throttle authentication attempts.
- Validate all request bodies and normalize untrusted values.
- Never expose credentials in logs or documentation.
