# Assets and Media

## Asset Source

The canonical asset source is `Assets/`. The application references media through `/assets/...` paths.

`web/scripts/prepare-assets.mjs` copies assets from `Assets/` into `web/public/assets/` during builds. `web/public/assets/` is generated and intentionally excluded from Git.

## Asset Rules

- Preserve real aspect ratios.
- Use cover and gallery media as distinct choices.
- Keep all source paths URL-encoded where spaces or special characters exist.
- Do not add media to a public project unless the source file exists.
- Files 100 MB or larger are skipped by the preparation script.
- Prefer lazy loading and avoid loading all videos simultaneously.

## Verified State

- 218 unique project asset references were checked.
- 0 references are missing from `Assets/`.
- No source asset is currently 100 MB or larger.
