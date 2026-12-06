# Website CMS
This phase adds Website Management to the Admin menu using the existing settings.write permission. The backend additionally checks the active user's current permission in the database. All seven pages keep their JSX layout; existing copy is the fallback if the API is unavailable.

## Local setup
From backend/, after confirming DATABASE_URL points to the intended local database (never production):
```powershell
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261206090000_website_content/migration.sql
npm run build
npm run dev
```
The SQL is additive and idempotent. Do not reset, seed or db push an existing database. Run frontend and admin using their existing npm run dev commands. Both need VITE_API_URL (default local API http://localhost:4000/api/v1). Add the actual frontend and admin development origins to CORS_ORIGIN.

## Editing
Select a page, edit fields, save draft (not public) or publish. A revision check rejects concurrent edits. Reload before retrying a conflict. Restore defaults fills the form; save or publish to apply. Public endpoint returns published overrides only. Reload the public page to see published changes. The module edits existing fixed content slots; layout, service route slugs, icon structure, pricing and CRM records are not editable here. Media replacement uses direct HTTPS URLs or local public paths; hosting/upload and new collection entries are a later extension.

## Production
Apply the same reviewed SQL on the intended database after backup, then deploy API, Admin and public frontend. Configure production VITE_API_URL for both Vite apps. Never expose MySQL or secrets publicly.

Content fields are grouped by section and searchable. In the current implementation, services, portfolio items, industries and slides have fixed slots; users can replace the text and image/video URLs but cannot add or remove slots. Business hours, vision and mission are not separate existing layout sections and have not been introduced as new layout elements.
