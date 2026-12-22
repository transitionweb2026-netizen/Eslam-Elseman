# Dr. Islam El-Samman: website and dashboard

The bilingual website (Arabic at `/ar`, right to left; English at `/en`) of
Dr. Islam El-Samman, general and laparoscopic surgery, with its own content dashboard at
`/admin`.

Built with Next.js 16, React 19, TypeScript and Tailwind CSS 4. Content, files,
booking requests and administrator accounts are stored in Supabase (Postgres, Auth,
Storage).

## Documentation

- [docs/supabase-setup.md](docs/supabase-setup.md): connect a Supabase project, step by step
- [docs/cms-architecture.md](docs/cms-architecture.md): data model, publishing, security, caching, tests
- [docs/backup-and-rollback.md](docs/backup-and-rollback.md): backups, undo and recovery

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000/ar
```

Without a Supabase project, the website shows its bundled content and `/admin`
explains the missing setup. To connect a project, follow
[docs/supabase-setup.md](docs/supabase-setup.md).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Database security and publishing tests on a local PostgreSQL engine, plus content-rule tests |
| `npm run cms:seed [-- --dry-run]` | Import the bundled content and photos into Supabase (safe to repeat) |
| `npm run cms:admin -- list \| add \| disable \| reset-password` | Manage who may use the dashboard |
| `npm run cms:check` | Check the Supabase project as a visitor would (read-only) |
| `npm run cms:emulator` | Local stand-in for Supabase on port 54321, for offline trials. It is not Supabase. |

## Secrets

Keys go in `.env.local`, which git ignores; `.env.example` lists them. Never commit
real keys, and never put the secret key in a `NEXT_PUBLIC_` variable.
