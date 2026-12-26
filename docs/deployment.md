Publish this project as a Cloudflare Worker with Static Assets and a D1 database. Use the Workers Free plan. A static Pages ZIP upload cannot execute this application’s backend.

1. Open PowerShell in the project directory.

   ```powershell
   Set-Location 'C:\Users\LENOVO\OneDrive\Desktop\Work\madar\Madar-website-v4'
   npm ci
   ```

   A fresh computer requires Node 22.19 or newer. This workspace already has a project-local compatible runtime for the project commands.

2. Sign in to Cloudflare.

   ```powershell
   npm run cf -- login
   npm run cf -- whoami
   ```

   Complete the browser authorization. The second command should identify the intended account. If multiple accounts are available, set the selected account’s `account_id` in `wrangler.jsonc`.

3. Create the database.

   ```powershell
   npm run cf -- d1 create madar
   ```

   Copy its database ID into `wrangler.jsonc`, replacing only the all-zero `database_id`. Keep `binding` as `DB` and `database_name` as `madar`. If Wrangler offers to update the configuration, verify the existing database entry is updated without adding a duplicate binding.

4. Create the remote tables and validate the build.

   ```powershell
   npm run db:remote
   npm run build
   npm run check
   npm test
   npm run deploy:preview
   ```

   Confirm the remote migration prompt. The initial public content is bundled from `data/content.json`. The first admin save stores the edited content in D1. Existing content is never overwritten by later code deployments.

5. Publish the application.

   ```powershell
   npm run deploy
   ```

   Use the `https://madar-website-v4.<your-subdomain>.workers.dev` URL printed by Wrangler. If Cloudflare asks for a workers.dev subdomain, choose one for the account. The admin remains disabled until the next step.

6. Set the administrator password.

   ```powershell
   npm run cf -- secret put ADMIN_PASSWORD
   ```

   Enter a unique password of at least 12 characters at the hidden prompt. The username defaults to `admin`. To use another username, also run `npm run cf -- secret put ADMIN_USER`. Never put real passwords in source files or chat. The old PHP administrator password is not imported.

7. Verify the deployed application.

   - Open `/`, `/index.php?lang=en`, and `/admin/`.
   - Check a service page, navigation dropdowns, mobile layout, images, and video.
   - Sign in and save an intentional content update, then verify it publicly.
   - Submit a clearly marked test inquiry and confirm it appears in the admin.
   - Check that `/data/admin.json` and `/includes/bootstrap.php` return 404.
   - Export a database backup after setup.

8. Optionally attach an existing domain from the Worker’s Settings → Domains & Routes → Add → Custom Domain. Domain registration is separate from free Workers hosting. Retain the existing production site until the workers.dev preview passes review.

Email notifications are optional. Contact inquiries always save in D1 when submission succeeds. To enable email, configure a Resend account with a verified sender, set `RESEND_API_KEY` and `MAIL_FROM` with `npm run cf -- secret put NAME`, then set the recipient under admin account settings. This external service has its own limits and terms. No email provider is activated by this project automatically.

The free deployment uses no R2 bucket. Existing media are static assets. New uploads use D1 and are limited by this implementation to 3 MiB per logo, 5 MiB per image or video, and 50 MiB of uploaded media in total. Those are application choices to keep D1 use modest. The old PHP uploader accepted videos up to 30 MiB. Larger future media storage needs a separate decision.

Cloudflare currently documents 100,000 Worker requests per day and a 10 ms CPU allowance on Workers Free. Static asset delivery can bypass Worker execution. D1 Free has separate read, write, and storage quotas. This design aims to fit a small corporate site within those allowances. Free service is subject to quotas, and deployed CPU usage still needs monitoring.

Sources are [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/).

For subsequent releases, run the checks and `npm run deploy`. Do not re-create the database. `npm run db:remote` applies only new migrations. Inspect Cloudflare’s deployment history to roll back code. Code rollback does not undo database changes. Export D1 independently with `npm run cf -- d1 export madar --remote --output=madar-backup.sql` and keep that file private. Database exports include credentials and inquiries.
