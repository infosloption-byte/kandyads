# Website media library — phases 2 and 3
The Admin menu includes Media Library, and each existing CMS image/video field has a picker with upload. The draft/publish workflow is unchanged. Uploading does not publish a page, but uploaded file bytes are publicly accessible by their unguessable URL immediately. Only upload public marketing assets.

## Local upgrade
Preserve local modifications and switch to feature/website-media-library. From backend/ confirm DATABASE_URL points to the intended local database:
```powershell
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261206120000_website_media/migration.sql
npm run build
npm run dev
```
If the earlier WebsiteContent migration has not been applied, apply it first. No dependency installation or database reset is required on an already configured installation. Restart both Vite apps. Media bytes default to backend/.data/website-media and are ignored by Git; keep that folder.

## Operation
Upload JPG/PNG/WebP up to 8 MiB, MP4/WebM up to 50 MiB. File signature checks are basic format checks, not malware scanning or complete decoding. The picker filters image/video slots. Existing external URLs and bundled defaults remain valid. The media library supports search, paging, preview, renaming, copying references, archiving and restoration. Archive hides a file from new selections but does not remove its public URL, so drafts and published pages remain valid. Permanent deletion, malware scanning, image processing, transcoding, quotas and object storage are not implemented.

## Production
The Docker API service has a dedicated named media volume mounted at /app/.data/website-media. Back up the volume together with MySQL. Do not deploy this file-storage API to an ephemeral serverless filesystem. The API nginx virtual host allows 50m request bodies; apply the equivalent change to the active HTTPS configuration during deployment. Set both Vite apps' VITE_API_URL to the production API and optionally set Admin VITE_PUBLIC_SITE_URL to the public site for previewing built-in paths. Do not commit media or secrets. Verify volume permissions, capacity, access controls, backups and HTTPS before launch.
