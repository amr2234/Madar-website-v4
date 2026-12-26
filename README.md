Madar runs on Cloudflare Workers with D1 storage. The existing public and admin designs, CSS, JavaScript animations, content, and query-based URLs are preserved.

The new application lives in `src/`. The original PHP files remain as a reference and rollback source. Only the generated `dist/` assets and the bundled Worker are deployed. The build excludes PHP, private data files, backups, tools, and credentials.

```text
src/
  worker.js          Request routing
  http.js            Shared HTTP helpers
  contact.js         Contact submissions and optional notifications
  render/            Existing public layouts and page templates
  admin/             Admin views, authentication, and content editing
  storage/           D1 documents, inquiries, backups, and media
  generated/         Build-generated asset inventory
migrations/          D1 database schema
scripts/             Build, command launcher, and validation
tests/               Design fingerprints, rendering, and Worker integration
docs/                Deployment instructions and implementation status
assets/              Unchanged public design assets
uploads/             Existing media deployed as static assets
admin/               Original PHP admin and unchanged CSS/JS
includes/            Original PHP components and page templates
data/content.json    Initial content used until the first D1 save
dist/                Generated deployment assets
```

Use Node 22.19 or newer. This workspace also contains an ignored project-local Node 22 runtime, which `scripts/run.mjs` selects automatically. On a fresh machine, install a supported Node version before `npm ci`.

```powershell
npm ci
npm run build
npm run db:local
# Copy .dev.vars.example to .dev.vars and replace the example password.
npm run dev
```

The preview runs at the URL printed by Wrangler. Arabic uses `/`, English uses `/index.php?lang=en`, and administration uses `/admin/`.

```powershell
npm run check
npm test
npm run deploy:preview
```

Read [the deployment instructions](docs/deployment.md) before publishing. Read [the implementation status](docs/implementation.md) for limits and remaining verification.
