# Next Actions

## Immediate

1. Implement a real contact submission API or approved third-party form service.
2. Move CMS JSON data to durable storage or a database.
3. Add login attempt throttling.
4. Add unit and route tests.
5. Add an end-to-end smoke suite for public and admin routes.

## Before Production CMS Changes

1. Back up `web/data/*.json`.
2. Test draft, publish, and rollback behavior.
3. Verify project category edits do not remove media or URLs.
4. Verify mobile layouts and video behavior.
5. Check build logs for oversized or missing assets.
