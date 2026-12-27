# Prism database

`migrations/` is the versioned database source of truth. It includes the original production migration versions recovered from Supabase migration metadata on December 27, 2026, the RLS ownership fix, AI quota, checked admin operations, grant reconciliation section/category integrity constraint, and private admin catalog-change audit. The recovered historical data updates modify **public interview content only**; no production users, notes, bookmarks or credentials were exported.

Historical SQL is preserved rather than rewritten. One installation adjustment is documented in `20261227054652_prism_content_health.sql`: a fresh database runs migrations before any seed, so the immediate catalog check is skipped only for an entirely empty catalog. The scheduled function still detects missing content. The exact already-deployed SQL is preserved in `keepalive.sql`.

## Local development

Use a local PostgreSQL 17 Supabase stack. Do not run these test or seed commands against a production database.

```sh
supabase start
supabase db reset
node --import tsx --test scripts/migrate-data.test.ts
supabase test db
```

The SQL suites use synthetic auth users/content and transactions that roll back. They test both positive and negative ownership operations, administrator vs learner access, stale reorder/delete protection, least privilege, AI quota access, and section/category integrity.

## Seed an empty development database

The old importer wrote to a remote database using a privileged API key and independently upserted tables. It has been replaced by a deterministic, validated SQL generator that makes **no network or database calls** and needs no secret.

```sh
node --import tsx scripts/migrate-data.ts --dry-run
node --import tsx scripts/migrate-data.ts --sql > /tmp/prism-seed.sql
# Review the generated file and use the local DB URL from "supabase status":
psql "$LOCAL_DB_URL" -v ON_ERROR_STOP=1 -f /tmp/prism-seed.sql
```

The script validates all IDs, references, French typography, anti-slop rules, and `i18n` metadata, and follows the canonical v2 fixture order (12 categories, 31 sections, 112 questions). The fresh-seed transaction (`--sql`) locks the content tables and refuses to run if **any** catalog table is non-empty, preserving administrator edits. To upgrade an existing v1 database in place while migrating user progress, apply `migrations/20261227200118_refactor_catalog_v2.sql` (generated via `--refactor-sql`). The version was aligned with the production Supabase migration ledger on December 27, 2026. Production execution also captured the v1 catalogue and question-linked learner state in a restricted, non-API rollback schema before modifying it. The repository keeps the portable catalogue migration without a production-specific backup guard so it can be replayed on a fresh development database. Retired unmapped progress is archived, not visible in v2. Production restoration requires an authorized database backup/export, not reseeding.

## Security notes

- Learners only read/write their own bookmarks, notes, viewed and revealed records; policies enforce row ownership on both existing and proposed records.
- Anonymous visitors only read the public catalog. Administrators can insert/update content through role-checked RLS and can delete through the checked RPC after a current impact preview. Ordinary users cannot assign their own admin role.
- Catalog writes performed by administrators create a private audit record containing actor ID, entity ID, operation and timestamp (not note text, question content or credentials).
- Privileged deletion helpers are outside the exposed API schema, enforce admin authorization, and have a fixed empty search path. AI quotas are reserved by the service role only; server-side credentials are never part of the Angular bundle.
- Leaked-password screening is a paid Supabase Pro feature ([Supabase Auth password security](https://supabase.com/docs/guides/auth/password-security)). On the Free plan, use Auth Dashboard password minimum length (recommend at least 12 for new passwords), keep sign-in compatible with existing users, require fresh authentication for sensitive changes where supported, and offer the built-in MFA features. Client validators are not backend enforcement. Do not upgrade billing without authorization.
- Before the next deployment, review the Supabase Dashboard logs and incident response obligations for the previously permissive user-state policies. The policy defect established exposure capability; it does not establish that another user's data was actually accessed. No private row content was retrieved to diagnose it.
- Run a Supabase security advisor review after each migration; do not remove foreign-key indexes solely because statistics report them unused. Supabase Free accounts can pause for inactivity and the health job is not a guarantee against pausing.
