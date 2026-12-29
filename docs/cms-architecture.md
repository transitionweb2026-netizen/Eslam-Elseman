# CMS architecture

This document is for developers who maintain the website. To connect a Supabase
project, see [supabase-setup.md](supabase-setup.md). For backups and recovery, see
[backup-and-rollback.md](backup-and-rollback.md).

## Overview

```
Visitor ──▶ Next.js pages (/ar, /en) ──▶ published_content ───────────┐
                    ▲  cached under the tag "cms"                     │
                    │  refreshed on publish                           │
Admin ──▶ /admin (server-rendered) ──▶ server actions ──▶ working     │
           session checked on every         as the       tables ──▶ publish_content()
           page, action and API route       admin (RLS)                         │
                                                                     Supabase Postgres + Storage
```

- **One Next.js app** holds the public website and the dashboard. There is no separate
  admin service.
- **Supabase** provides Postgres, Auth (email and password; no public sign-up) and
  Storage (one public bucket named `media`).
- **Drafts and published content are separate.** Editors change the working tables.
  Visitors read only `published_content`, which holds copies made at publish time.

## Data model

22 tables, all in `public`, all with Row Level Security.

### Content: working copies

| Table | Holds | Relationships |
| --- | --- | --- |
| `pages` | The six pages: key, SEO fields, publish state | has many `page_sections` |
| `page_sections` | One row per section: `type`, `data` (fields of that section type), `surface`, `is_visible`, `sort_order` | `page_id` → `pages` (cascade) |
| `doctor_profile` | Single row: name, title, biography, contact | `portrait_id` → `media_assets` |
| `specialties` | Specialty areas (shown as sections, never as pages) | has many `services` |
| `services` | Procedures; feed the cards and their popups. The columns `anaesthesia_*`, `duration_*`, `stay_*` and `recovery_*` are no longer edited or shown, and are kept only so no data is dropped | `specialty_id` → `specialties` (restrict) |
| `video_categories`, `videos` | Video topics and 9:16 videos (file or YouTube) | `category_id` → topic (restrict); `file_id`, `cover_id` → media; `service_id` → service |
| `article_categories`, `articles` | Topics and articles; rich text in `body_ar` and `body_en`; one address per language (`slug_ar`, `slug_en`) | `category_id` → topic (restrict); image ids → media; `service_id` → service |
| `testimonials` | Written or video testimonials, with `approval_status`, `approved_on` and a private `consent_note` | media and service ids |
| `faqs`, `navigation_items` | Questions; header and footer links | — |
| `footer_settings`, `site_settings`, `interface_texts` | Single rows: footer, global settings (contacts, colours, booking, languages), overridden interface wording | media ids |

Every content table shares these columns: `sort_order`, `is_demo`, `seed_key`, `status`
(`draft` or `published`), `version`, `published_version`, `published_at`, and the
`created_*` and `updated_*` columns. Each language has its own column (`name_ar`,
`name_en`).

### Publishing, history and media

| Table | Purpose |
| --- | --- |
| `published_content` | What visitors read. Key: `(entity_type, entity_id)`. Holds `data` and the article `body`. Written only by `publish_content()` and `unpublish_content()`. |
| `content_revisions` | History. One row per create, update, reorder, publish, unpublish, delete and restore, with a snapshot and the actor. The last 60 per item are kept. |
| `media_assets` | One row per uploaded file: path, type, size, dimensions, blur placeholder, alt text per language, focal point, credit. |
| `media_references` | Where each file is used, separately for drafts and for published content. Kept up to date by triggers. Used for the "in use" warning before a delete. |
| `seed_log` | Items already imported by `npm run cms:seed`. |

### Other

| Table | Purpose |
| --- | --- |
| `admin_users` | Who may use the dashboard: `user_id` → `auth.users`, `role`, `is_active`. Writable only with the secret key. |
| `booking_requests` | Requests from the contact form: name, phone, preferences, chosen procedure, message, status, internal notes, and a hashed sender id used for rate limiting (never the address itself). |

### Views and functions

- `content_snapshot` (view): the working copy in the exact shape of
  `published_content`. Publishing copies its rows, and the draft preview reads it
  directly, so a preview always matches what publishing will produce.
- `content_index` (view): one line per item for the dashboard lists.
- Functions callable by administrators: `publish_content`, `unpublish_content`,
  `reorder_content`, `restore_revision`, `delete_media`, `replace_media`,
  `undo_media_replacement` and `current_admin`. Each one checks the caller is an active
  administrator.
- `submit_booking`: callable only with the secret key, from the server.
- Helpers live in the `private` schema, which the Data API does not expose.

## Editing and publishing

1. **Save** writes the working row. A trigger increments `version`. Only the changed
   columns are sent, and the save includes the version it started from. If someone
   else saved in between, the save is refused with a conflict message instead of
   overwriting their work.
2. **Preview** sets Next.js draft mode. Draft content is shown only when the draft cookie
   and a valid administrator session are both present. A copied preview cookie alone
   shows the published site.
3. **Publish** first checks in the app that required fields are filled in both active
   languages, that the parent category is published, and that a testimonial has its
   approval. It then calls `publish_content()`, which repeats the critical checks,
   copies the row from `content_snapshot`, records the revision and refreshes the cache.
4. **Unpublish** removes the copy at once. The working row stays as a draft.

A page is published together with its visible sections. Sections are never published
on their own.

Database rules that do not depend on the app:
- `status`, `version` and `published_*` can be changed only by the publishing functions.
- A testimonial cannot be published without `approval_status = 'approved'`, an
  approval date and `is_demo = false`.
- If a published testimonial loses its approval or is marked as demo, it is removed from
  `published_content` in the same update (trigger `b_consent`).
- Deleting an item removes its published copy.
- A file referenced by content cannot be deleted without explicit confirmation.

## Security

Three independent layers:

1. **`proxy.ts`** runs before `/admin` and `/api/admin`. It verifies and renews the
   session token and sends visitors without one to `/admin/login`. Dashboard responses
   are marked `private, no-store`.
2. **`lib/admin/auth.ts`.** Every dashboard page, server action and API route calls
   `getAdminSession()` or `requireAdmin()`. It asks the Auth server whether the session
   is still valid (`getUser`), then asks the database whether the user is an active
   administrator (`current_admin`). The client it returns acts as that user.
3. **Row Level Security and grants** in Postgres:
   - Visitors (`anon`) can read `published_content`, and the media rows and files that
     published content uses. Nothing else.
   - Signed-in users who are not active administrators get exactly what visitors get.
   - The default Supabase grants are revoked first, then granted back table by table.
   - Storage uploads, replacements, deletions and listings require an administrator.
     File paths must start with `images/`, `videos/`, `covers/` or `documents/`.

The publishable key is the only key in the browser. The secret key is read only on the
server: in `createSecretClient()`, used by the booking form, and in the setup scripts.

## Storage

- One public bucket, `media`. *Public* means a file can be downloaded by its exact
  address, which the website and the image optimiser need. Files cannot be listed or
  changed without being an administrator. Each path contains a random id, so the address
  of an unpublished file cannot be guessed.
- Folders: `images/`, `videos/`, `covers/`, `documents/`.
- Allowed types and limits: images up to 10 MB, videos up to
  `NEXT_PUBLIC_MAX_VIDEO_MB` (default 50 MB), PDF files up to 20 MB. The bucket also
  enforces the type list and a ceiling of 200 MB.
- Videos upload in parts with tus (resumable). Images get their dimensions and a blur
  placeholder.
- **Replace** keeps the same record, so every page that uses the file shows the new one
  at once. The previous file is kept so the replacement can be undone.

## Caching

- Visitor pages read content through `lib/cms/source.ts`, cached with `"use cache"`
  under the tag `cms` (`cacheLife("max")`). Supabase responses themselves are fetched
  with `no-store`, so the tag is the only cache to invalidate.
- Every action that changes what visitors see calls `refreshSite()`
  (`lib/admin/action-tools.ts`), which calls `updateTag("cms")`.
- **Known behaviour (Next.js 16.5.3):** after an update, the first request to each
  Arabic article page could still return the previous version. The next request was
  correct. English article pages and all other pages were correct on the first request.
  As a mitigation, `refreshSite()` asks the server to load every published Arabic
  article page once, through `after()`, starting with the articles just changed. In
  testing, the pages were up to date about two seconds after a publish. Re-check this
  after upgrading Next.js; the mitigation can be removed once it is no longer needed.
- Changes made directly in the database (Table Editor, SQL, a restore) do not refresh
  the cache. Publish something in the dashboard or redeploy afterwards.

## Content rules

- Fields are defined once in `lib/cms/entities.ts` (items) and `lib/cms/sections.ts`
  (section types). The same definitions drive the dashboard forms, validation
  (`lib/cms/validate.ts`) and the resolver that builds each page (`lib/cms/site.ts`).
- Links are stored without a language prefix and localised when the page is built.
  Links to an unpublished page are dropped everywhere.
- Rich text is stored as a TipTap document. It is sanitised before it is stored: only
  known nodes, marks and safe links are kept. The article renderer
  (`components/articles/rich-text.tsx`) outputs only those known nodes and checks every
  link again.
- Labelled samples for empty places stay in code (`lib/cms/samples.ts`). They appear only
  where a section's sample switch is on, and always carry a visible "sample" label.

## Tests

| Command | What it covers |
| --- | --- |
| `npm test` | `tests/database-security.test.ts`, `tests/database-publishing.test.ts`: all migrations on a fresh PostgreSQL engine (PGlite), with visitor, stranger and admin roles. They cover RLS, grants, storage rules, publishing, drafts, history, media safeguards, testimonial consent and booking limits. `tests/content-rules.test.ts` covers validation, the sanitiser, links, slugs, booking input and the resolver. |
| `npm run typecheck`, `npx eslint .`, `npm run build` | Types, lint and production build |
| `npm run cms:emulator` | A local stand-in for Supabase (PGlite, plus the Auth, Data API and Storage endpoints this project uses), for trying the whole site offline. It is not Supabase. |
| `npm run cms:check` | The real project, checked as a visitor (see the setup guide, step 7) |

The test accounts (`owner@example.test`, `stranger@example.test`) exist only in the
local emulator and the test database.

## Where things are

| Path | Contents |
| --- | --- |
| `supabase/migrations/` | Schema, rules, functions, storage |
| `lib/supabase/` | Environment and clients (browser, session, public, secret) |
| `lib/cms/` | Field definitions, validation, seed, resolver, loader |
| `lib/admin/` | Auth, server actions, dashboard data, labels and errors |
| `lib/booking/` | Booking form validation and action |
| `app/[lang]/` | Public pages |
| `app/admin/` | Dashboard pages |
| `app/api/admin/preview/` | Enter and leave draft preview |
| `components/admin/` | Dashboard interface |
| `scripts/cms-*.ts` | Seed, administrators, visitor check |
| `tests/` | Automated tests and the emulator |
