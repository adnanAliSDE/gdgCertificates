# Database

The migration in `supabase/migrations/202612270001_init.sql` creates `volunteers` and `certificates` with UUID primary keys, lower-case unique volunteer emails, a foreign key, indexes, and the idempotency constraint. Certificate `issued_at` is intentionally fixed to `27 December 2026`, the DevFest event date, so later downloads do not change the date printed or verified.

Apply it with `supabase db push` (after linking the project) or paste it into the Supabase SQL editor. RLS is enabled and all direct anon/authenticated table privileges are revoked. Edge Functions use `SUPABASE_SERVICE_ROLE_KEY` server-side.
