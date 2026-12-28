# Setup and Running

## Local Development

Install dependencies and start Next.js from the `web/` directory:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000` for local development.

## Build and Export Preparation

Prepare the asset mirror and build the production application:

```bash
npm run prepare-assets
npm run build
```

The Vercel build command is `npm run vercel-build`, which prepares assets before building.

## Production PM2 Host

The PM2 app is named `Saad-portfolio` and listens on port `3001`.

```bash
npm ci
npm run prepare-assets
npm run build
pm2 restart Saad-portfolio --update-env
```

The production host URL is `http://localhost:3001` internally. Use the configured Cloudflare hostname for public access.
