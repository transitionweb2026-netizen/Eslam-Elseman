# Backups and rollback

Most mistakes can be undone from the dashboard. Backups are for the rare cases it
cannot undo, and they must be taken before any change to the database structure.

## Undo built into the dashboard

| Situation | What to do |
| --- | --- |
| A published item is wrong | **Unpublish** removes it from the website at once. The content stays as a draft. |
| An edit was a mistake | Every item keeps its last 60 versions. Open **Earlier versions** (or **History**) and choose **Restore**. The old version comes back as a draft, so check it before publishing. |
| An item was deleted | **History** lists deletions. Restoring brings the item back as a draft. |
| A photo was replaced by mistake | Open it in the media library and choose **Back to the previous file**. |
| A patient withdraws consent | Set the testimonial to *Approval withdrawn* and save. It leaves the website in the same save, and the database enforces this too. |
| Someone should lose access | `npm run cms:admin -- disable <email>` |
| A booking request should be kept but cleared from the list | Set it to *Archived*. Deleting a request erases the patient's details for good and has no undo, by design. |

Two safety rules apply as well:
- A file that is still used by published content is never deleted silently. The
  dashboard lists where it is used and asks for confirmation first.
- `npm run cms:seed` never overwrites or brings back anything. Items it already
  imported are skipped, including items deleted in the dashboard since.

## Database backups

**Your plan:** open **Database › Backups** in Supabase. Paid plans keep daily backups
that can be restored from there. Do not count on that alone: take your own backup
before the moments listed below.

**Your own backup** needs the database connection string. Find it under **Connect**
(at the top of the project page) › *Session pooler*, and use the database password
from setup step 1. With the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase db dump --db-url "<connection string>" -f backup/schema.sql
supabase db dump --db-url "<connection string>" -f backup/data.sql --data-only
```

`pg_dump` works too:
`pg_dump "<connection string>" --format=custom --no-owner -f backup/site.dump`.

**Files** (photos, videos) are not part of a database backup. Download the `media`
bucket separately, from **Storage** or with
`supabase storage cp -r ss:///media ./backup/media --experimental`.

Keep backups outside this folder and outside git: they contain booking requests,
which are personal data.

### Take a backup

- before running a new or changed migration on a project that holds real data;
- before a large clean-up in the dashboard;
- once a month.

## Changing the database structure

The migrations in `supabase/migrations/` follow these rules. Keep them for every future
change:
- **Additive only.** They create what is missing (`if not exists`) and replace
  functions, rules and triggers (`create or replace`, `drop … if exists` followed by
  `create`). They never drop a table or a column and never delete content.
- **Safe to repeat.** Running a file again changes nothing that is already in place.
- **A real removal takes three steps.** First the code stops using the table or column.
  Then a backup is taken. Only then is it dropped, in a new migration, with explicit
  approval. A drop is never mixed into an ordinary migration.
- **Tested first.** `npm test` applies all migrations to a fresh local PostgreSQL
  engine and checks the security and publishing rules before anything reaches the real
  project.

## Rolling back

| What went wrong | Rollback |
| --- | --- |
| A new website version misbehaves | Deploy the previous version. The database does not need to change, because migrations only add things the older code ignores. |
| A function or rule changed by a migration misbehaves | Run that migration file as it was in the previous commit (take it from git). It replaces the function or rule with the earlier version. |
| Content was damaged in bulk | Restore single items from **History** first. If there are too many, restore the backup into a **new** Supabase project, check it there, then point the website's environment variables at it and redeploy. Never restore over the live project without a fresh backup of it. |
| A key leaked | Create a new key in **Project Settings › API Keys**, put it in `.env.local` and on the host, redeploy, then delete the old key. For a leaked administrator password, use `npm run cms:admin -- reset-password <email>`. |

After any restore made directly in the database, publish one item in the dashboard,
or redeploy, so that the website's cache shows the restored content.
