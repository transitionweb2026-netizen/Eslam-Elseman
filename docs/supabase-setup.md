# Connecting the website to Supabase

The website and its dashboard (`/admin`) read and store everything in a Supabase
project: content, photos and videos, booking requests and administrator accounts.
Until the project is connected, the website shows its bundled content and the
dashboard sign-in page explains that the setup is missing.

Follow the steps in order. Each step says how to check that it worked.

| Step | What | Where |
| --- | --- | --- |
| 1 | Create the project | supabase.com |
| 2 | Close public sign-up | Supabase › Authentication |
| 3 | Create the tables, rules and storage | Supabase › SQL Editor |
| 4 | Put the keys in `.env.local` | this folder |
| 5 | Import the current content | `npm run cms:seed` |
| 6 | Create the administrator | Supabase › Authentication, then `npm run cms:admin` |
| 7 | Check the project as a visitor | `npm run cms:check` |
| 8 | Try it locally | `npm run build` and `npm run start` |
| 9 | Hosting (later, with your approval) | your hosting provider |

---

## 1. Create the project

1. Sign in at [supabase.com](https://supabase.com) and choose **New project**.
2. Name it, for example `el-samman-website`.
3. **Database password:** let Supabase generate it and keep it in a password manager.
   The website never uses it. You need it only for backups (see
   [backup-and-rollback.md](backup-and-rollback.md)).
4. **Region:** the one closest to the patients, for example *Central EU (Frankfurt)*.
5. Wait until the project is ready.

## 2. Close public sign-up

Nobody may create an account on their own. Administrators are added by you in step 6.

1. Open **Authentication › Sign In / Providers**.
2. Turn **Allow new users to sign up** off and save.
3. Keep the **Email** provider on: administrators sign in with email and password.

This is a second lock, not the only one. An account can open the dashboard only when
it is listed in the `admin_users` table, and only the secret key can write that table.

## 3. Create the tables, rules and storage

The SQL files in `supabase/migrations/` create everything: 22 tables, Row Level
Security on every table, the publishing functions, and the `media` storage bucket with
its rules.

1. Open **SQL Editor › New query**.
2. Paste the full contents of each file and press **Run**, one file at a time, in this order:
   1. `20261221000100_admins.sql`
   2. `20261221000200_content.sql`
   3. `20261221000300_workflow.sql`
   4. `20261221000400_bookings.sql`
   5. `20261221000500_security.sql`
   6. `20261221000600_storage.sql`
3. Each file must end with *Success. No rows returned*. If one fails, stop and keep the
   error message. Do not edit the file to get past the error.

The files only create things that are missing. Running a file a second time is safe:
it deletes no data and replaces only the functions, rules and triggers that these
files define.

If you use the Supabase CLI instead, run `supabase link --project-ref <ref>` and then
`supabase db push`. The result is the same.

**Check:**
- **Table Editor** lists 22 tables, none marked *RLS disabled*.
- **Storage** has a bucket named `media` marked *Public*.

## 4. Put the keys in `.env.local`

1. In this folder, copy `.env.example` to a new file named `.env.local`.
   `.env.local` is ignored by git and is never committed.
2. Fill in:

| Variable | Where to find it | Who sees it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Project Settings › Data API**: Project URL, `https://<ref>.supabase.co` | Public |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Project Settings › API Keys**: publishable key, `sb_publishable_…` | Public: gives only what the database rules allow |
| `SUPABASE_SECRET_KEY` | **Project Settings › API Keys**: secret key, `sb_secret_…` | **Secret.** Used by the setup scripts, and on the server by the booking form. It never reaches the browser |
| `NEXT_PUBLIC_SITE_URL` | The website address, for example `https://example.com`, with no `/` at the end | Public |

Older projects show *anon* and *service_role* keys instead. They work too: put them in
`NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.

Rules for the secret key:
- Never put it in a variable whose name starts with `NEXT_PUBLIC_`.
- Never send it in a chat or an email, and never commit it.
- On the website it is used in one place only: the server code that stores a booking
  request (the database accepts new requests only through that key). The dashboard does
  not use it: every dashboard action runs as the signed-in administrator, under the
  database rules.
- If it leaks, create a new one under **API Keys**, put it in `.env.local` and on the
  host, and delete the old one.

## 5. Import the current content

```bash
npm run cms:seed -- --dry-run   # shows what would be imported and changes nothing
npm run cms:seed
```

The import uploads the website's photos to storage and copies the current pages,
sections, services, videos, articles, FAQs, menus, footer and settings into the
database. Everything it imports is published, so the website looks exactly as it does
today.

It is safe to run again. Each item is imported once and recorded in the `seed_log`
table. A second run skips items that already exist, so it never overwrites changes
made in the dashboard and never brings back an item that was deleted there.

**Check:** run `npm run cms:seed -- --dry-run` again: every line should say `0 to import`.

## 6. Create the administrator

1. Open **Authentication › Users › Add user › Create new user**.
2. Enter the administrator's email and a strong password, and tick **Auto Confirm User**.
3. In this folder, run:

```bash
npm run cms:admin -- add doctor@example.com "Dr. Islam El-Samman"
npm run cms:admin -- list
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run cms:admin -- disable <email>` | Removes the person's dashboard access. The account stays. |
| `npm run cms:admin -- reset-password <email>` | Prints a temporary password once, for a forgotten password. |

The website has no "forgot password" page on purpose. Only someone with the secret
key can reset a password.

## 7. Check the project as a visitor

```bash
npm run cms:check
```

This connects with the publishable key only, the same way a visitor's browser does.
It confirms that a visitor:
- can read the published content and photos;
- cannot read booking requests, drafts, administrator records or the history;
- cannot write bookings, call the booking function directly, publish, or upload or list files;
- cannot sign up.

It changes nothing in the project. Every line must say `ok`. If any line says `FAIL`,
do not put the website online: keep the output and fix the cause first.

The automated tests in this folder (`npm test`) run the same migrations on a local
PostgreSQL engine and a local Supabase emulator, not on your Supabase project.
`npm run cms:check` is the check against the real project.

## 8. Try it locally

```bash
npm run build
npm run start
```

Then:
1. Open `http://localhost:3000/ar` and `/en`. Both should look as before.
2. Open `http://localhost:3000/admin`, sign in, and look at the overview.
3. Change something small, for example a service's short description. Use **Preview**, then
   **Publish**, and check the public page.

## 9. Hosting (later, with your approval)

When the website is put online, the host needs the same values as `.env.local`, set
as environment variables in the hosting provider's project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`: server-only (not exposed to the browser). Without it the
  booking form cannot save requests.
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_MAX_VIDEO_MB` (optional)

Also, in Supabase, open **Authentication › URL Configuration** and set **Site URL** to
the website address.

## Before the launch

- **Samples:** every page with a *Testimonials* section has the switch *Fill empty
  places with temporary samples*. It is on while real testimonials are missing.
  Before the launch, turn it off and publish the page (dashboard › Pages and sections).
- **Demo items:** items marked *Demo* (a red badge in the dashboard) are placeholders.
  Replace them with real content before the launch.
- **Testimonials:** a testimonial is published only after the patient's written
  approval and its date are recorded. If the patient withdraws approval, set the status
  to *Approval withdrawn* and save: the testimonial leaves the website at once.

## Limits worth knowing

- **Images:** up to 10 MB each, in JPEG, PNG, WebP or AVIF.
- **Videos:** up to 50 MB each, in MP4, WebM or MOV. The free Supabase plan accepts at
  most 50 MB per file. On a paid plan, raise **Storage › Settings › Upload file size
  limit** first, then `NEXT_PUBLIC_MAX_VIDEO_MB` (200 at most). Large videos upload in
  parts and resume after a dropped connection.
- **Changes made outside the dashboard:** an edit made directly in Supabase's Table
  Editor or SQL Editor does not refresh the website's cache. The website shows it after
  the next **Publish** in the dashboard or the next deployment. Use the dashboard for
  content: it also keeps the history and the safety checks.
