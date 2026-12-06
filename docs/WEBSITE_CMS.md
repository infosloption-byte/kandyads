# Website CMS
The Website Management module uses the existing settings.write permission and database-backed active-user checks. Scope is restricted to the customer's approved content areas.

- Home: original hero copy, additional slides (add/edit/remove/reorder), and brand partners (add/edit/remove/reorder). Other copy and the homepage video are static.
- About: result image only. Shared capability cards follow the Services collection.
- Services: collection with title, tagline, summary, image, detail heading, description, deliverables and related project category. Each entry has a stable route.
- Projects: collection with title, category, cover image, description, location, materials/scope and result, and individual detail routes.
- Industries: collection with title, description and image.
- Process: static, with no editable fields.
- Contact: phone numbers, WhatsApp, email addresses and addresses. Map query follows the primary address; verify Google Maps location accuracy.

No new table is required for collections: each collection is JSON stored inside the existing draft and published page records. Existing editable collection overrides are carried forward from the old fixed fields when no new collection has been saved. Retired text/video overrides remain stored but are ignored by the public site and editor. Back up the database before deployment. Each entry has an immutable slug; new entries use a generated identifier. Removing entries from a draft does not affect public pages until published. Removed service/project URLs show not-found content. This change does not alter the operational service catalog, quote pricing or CRM projects.

## Local setup
Ensure the existing WebsiteContent and WebsiteMedia migrations have been applied to the intended database. No additional migration for this scope change. Build and restart the backend, frontend and admin apps. Do not reset or seed an existing database.

## Editing
Save draft privately, publish explicitly, or restore the original defaults for the entire page. A revision check rejects concurrent edits. Media selectors use existing library assets; archived media URLs remain accessible. New entries without a replacement image use an existing generic or bundled fallback. Project detail optional fields are blank until real information is entered.

## Production
Deploy API and both Vite apps together after verifying local builds and publishing. Configure VITE_API_URL for both. Persistent media storage must be backed up with the database. See WEBSITE_MEDIA.md.
