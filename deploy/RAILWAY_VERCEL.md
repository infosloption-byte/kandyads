# KandyAds: Vercel + Railway deployment

## Architecture and prerequisites
- Use the existing public domain **https://kandyads.lk** and the generated HTTPS domains for Admin (`*.vercel.app`) and API (`*.up.railway.app`). LankaHost maintenance does not block deployment. The example hostnames below are placeholders, not provisioned services. No new DNS records or custom domains are required.
- Keep the existing public Vercel project and kandyads.lk DNS. New Admin Vercel project uses the same GitHub repo with Root Directory **admin**. API Railway service uses Root Directory **/backend** and the included Dockerfile. MySQL and API must be in the same Railway project and environment; place them in the same region when possible.
- This branch starts from the tested structured CMS/media main branch. The separate SEO PR #16 (including the homepage video management restoration) must be tested and merged before final production cutover, then reconcile both branches.
- Use a commercial-compatible Vercel plan and a Railway plan supporting persistent volumes and the required resources. No tracking or external notification integrations are configured here.
- Do not import local demo data into production. For a real existing database/media library, stop and plan a reviewed SQL export/import and coordinated volume copy instead of using the empty database initializer.
- Automated CI, dependency lockfiles/audit, authentication security review, backups/restore rehearsal and live acceptance remain launch gates. Password storage now uses scrypt with lazy upgrade of legacy salted SHA-256 hashes. Verify login throttling and legacy upgrades in staging before exposing the commercial API.

## 1. Railway — MySQL
Create a new project/environment, add a MySQL service named MySQL (MySQL 8), and confirm it has a persistent database volume. Keep public TCP networking disabled. If it already contains tables, do not use the initializer. Railway private references resolve from the API service inside the same environment.

## 2. Railway — API
Connect the same GitHub repository to a new service named kandyads-api. During staging choose feature/railway-vercel-deployment; select main only after the approved changes are merged. Configure Root Directory /backend and Dockerfile /Dockerfile relative to that root (auto-detected). Leave the Docker CMD as the start command; do not use npm run dev. Set a healthcheck path /ready and allow a reasonable startup timeout (e.g. 120 seconds). Use one replica, no sleep during production, and mount a separate API volume at /data. Use dashboard settings rather than a legacy railway.toml for newly created services. Set the variables below before deploying. Do not expose the API domain until the launch security checks are complete.

| Variable | Value |
| --- | --- |
| NODE_ENV | production |
| PORT | 4000 |
| DATABASE_URL | ${{MySQL.MYSQL_URL}} |
| JWT_SECRET | unique cryptographically random secret (at least 32 characters) |
| CORS_ORIGIN | https://kandyads.lk,https://www.kandyads.lk,https://YOUR-ADMIN.vercel.app |
| WEBSITE_MEDIA_DIR | /data/website-media |
| RAILWAY_RUN_UID | 0 |
| NOTIFICATION_EMAIL_ENABLED | false |
| NOTIFICATION_WHATSAPP_ENABLED | false |

The MySQL reference name must match the actual Railway service. RAILWAY_RUN_UID=0 permits the startup script to initialize the dedicated volume's ownership; it then drops to the node user before starting Fastify. Do not override RAILWAY_VOLUME_MOUNT_PATH; Railway provides it automatically. Replace YOUR-ADMIN.vercel.app with the actual stable Admin production domain assigned by Vercel, with no path or trailing slash. Until the Admin domain is known, omit that origin and add it when available. Only add exact trusted preview origins if needed. Never use wildcard origins. Keep database credentials and JWT_SECRET server-side; never put them in VITE_ variables. Do not enter secrets in GitHub or chat.

## 3. One-time initialization of an EMPTY production database
The historical migration directory has no full baseline; use the guarded script, not prisma migrate deploy. In Railway configure a **one-time pre-deploy command**:
    npm run db:initialize:production

Add these temporary API service variables using the Railway UI:
    KANDYADS_INITIALIZE_EMPTY_DB=true
    KANDYADS_ADMIN_EMAIL=<your real administrator email>
    KANDYADS_ADMIN_PASSWORD=<unique strong password, 16–200 characters>

The command runs within the private network, before mounting the media volume. It refuses any existing tables, validates required inputs, builds the base Prisma schema without accepting data loss, applies the ten ordered supplementary SQL scripts, and creates one administrator and the six estimator service records. No demo accounts or financial data. Do not run this concurrently. If the command fails partway, stop; the database may be partially initialized and the script intentionally refuses to rerun. Inspect and recover with a reviewed migration procedure. Never reset a database that contains real records.

After successful initialization, remove the pre-deploy command and the three temporary initialization variables together before the next deployment. Later deployments must not run the initializer. The script is not a general-purpose schema migration system. Formalize a reviewed production migration baseline before future schema changes.

## 4. Verify Railway service
Start API, inspect logs, then when safe to expose it, generate a Railway HTTPS domain for staging. /health checks the process, /ready verifies database connectivity, the required CMS/workflow tables and a write/readiness probe on the configured media directory. Expected /ready response:
    {"status":"ok","database":"reachable","media":"writable"}

Check /api/v1/public/website-content and /api/v1/public/quote-estimator. Check that an unauthenticated protected route is denied and invalid credentials are rejected. Do not use seed.ts in production. In Railway service Settings > Networking > Public Networking, generate an HTTPS domain targeting port 4000. Use the actual generated URL as the API origin; no custom domain is needed. Keep the MySQL service private.

## 5. Admin on Vercel
Import the same repo as a **separate** project. Root Directory admin; Vite framework; Node.js 22.x; install/build/output use admin/vercel.json. Set:
    VITE_API_URL=https://YOUR-RAILWAY-API.up.railway.app/api/v1
    VITE_PUBLIC_SITE_URL=https://kandyads.lk

For staging and production use the actual generated HTTPS Railway API URL with /api/v1 and allow the exact assigned Vercel Admin origin on Railway. Redeploy after changing Vite variables. The included SPA rewrite supports direct navigation/refresh on Admin routes and X-Robots-Tag prevents indexing. This is not authentication; the API still enforces login and permissions. Use the stable generated Vercel production domain for the Admin project. Copy it into the backend CORS_ORIGIN and redeploy the backend before testing login. No custom Admin domain is required.

## 6. Existing public frontend
Do not create a second public project. Once the API and Admin are verified, set VITE_API_URL=https://YOUR-RAILWAY-API.up.railway.app/api/v1 on the existing public Vercel project and redeploy approved main. Keep its current root/build settings, domain, DNS, and mail records. The deployment branch makes the existing quote calculator submit an enquiry to the CRM lead pipeline with the customer's configuration and indicative estimate; it does not generate a final quote or change pricing. Both quote and contact forms report success only after the API confirms a lead ID. Check both in Admin Leads.

## 7. Cutover without DNS changes
Use the actual platform-generated HTTPS domains for Admin and API. Do not alter existing LankaHost apex, www, MX, SPF, DKIM, mail or FTP records. Verify HTTPS, exact CORS origins and API connectivity before updating the live frontend. Keep MySQL private. Custom subdomains may be added later by changing the environment variables and redeploying; CMS managed media references are environment-neutral.

## 8. Verification and maintenance
- Backend and Admin builds, Docker image build, fresh MySQL initialization in a disposable staging environment, refusal to run against populated DB, /ready success and failure, shutdown/restart.
- Admin login, deep links and refresh, role enforcement, all business module reads/writes, audit log, PDF/export downloads, notifications with external delivery disabled.
- CMS draft/publish, image/video uploads and seeking, archived references, media persistence after restart AND redeploy, public contact/quote lead creation, production SEO output after separate SEO merge.
- Enable automated backups for both MySQL and the API media volume. Test a coordinated restore; media bytes and MySQL references must match. Restored files must be readable by the node user. A single volume-backed replica can have brief redeployment downtime.
- The API image and Admin currently install from package.json if no lockfile exists. This fixes a known CI setup problem but does not guarantee reproducible dependency versions. Commit reviewed lockfiles, resolve audit findings, and run all CI checks before launch.
- No actual Railway/Vercel resources are provisioned by this branch. No DNS changes are made. Do not merge or enable public production traffic without approval and verification.

## Authentication hardening
New accounts and password changes use salted scrypt (N=32768, r=8, p=3). Existing valid legacy passwords are upgraded after successful login without resetting credentials. The bootstrap script imports the compiled password module, so build before running it. Login and change-password attempts are limited per account and source address, with at most two concurrent authentication attempts per API process. Limits are process-local and reset on restart; a shared rate limiter is required before scaling beyond one replica. On Railway HTTPS ingress, use edge-generated X-Real-IP; keep the API free of public TCP proxies and untrusted private workloads and verify that spoofed headers are overwritten in staging. This is not a complete security audit; session revocation, current-role enforcement across all routes, public form abuse controls, dependency review, and backup tests still require verification.
