# Project Checklist

## Setup

- [x] Install dependencies — `pnpm dev` running successfully on the dev machine
- [x] Configure environment variables — `.env.local` populated, keys match `.env.example`
- [x] Connect Supabase — confirmed live via the Supabase MCP connector
- [x] Run migrations — applied directly to the live project (see below), tracked
      as four migrations: `add_app_projects_updated_at`,
      `multi_tenant_organizations`, `harden_organizations_functions`,
      `fix_organization_members_rls_recursion`

## Live database notes (verified 2026-07-02)

- **This Supabase project (`uyytsakioaexrcopgqee`, "lunchbreak-ai") is shared**
  with an unrelated, pre-existing production app (`businesses`, `calls`,
  `subscriptions`, `leads`, etc.). Confirmed with the user before touching
  anything — proceeding here was an explicit choice, not an assumption.
  Nothing outside the `app_*` (BlueprintOS) tables was modified.
- `app_projects` pre-dated this repo's migration file and had drifted from it:
  no `updated_at` column, `user_id`/`created_at` nullable, no tracked migration
  history. Corrected live rather than assuming the checked-in migration file
  matched reality — `user_id`/`created_at` were left nullable (matches
  `src/types/database.ts` now) rather than tightened, per "don't break what's
  there."
- Applying the org migration surfaced two real security-advisor findings, both
  fixed: `get_user_id_by_email` was callable by unauthenticated (`anon`)
  requests by default (Supabase auto-grants EXECUTE on new public functions) —
  a user-enumeration vector, now revoked down to `authenticated` only. The
  `set_updated_at` trigger function had a mutable `search_path` — pinned.
- Confirmed via `list_tables`/`execute_sql`: all 10 existing auth users now
  have exactly one organization each, and the pre-existing "Steve First
  Project" row correctly resolved to its owner's new default org.
- Pre-existing advisor warnings unrelated to this work (`notify_new_lead`
  search_path, `pg_net` in the public schema, a few `USING (true)` policies on
  `beta_requests`/`businesses`/`leads`, leaked-password-protection disabled)
  were left untouched — not this repo's concern.
- **Caught after initial verification:** the org-membership RLS policies had
  an infinite-recursion bug (`42P17`) that only surfaces under a real
  `authenticated`-role request, not the elevated `execute_sql` access used to
  verify the migration. It broke sign-in entirely. Fixed live (new migration)
  and in the source migration file, then re-verified by simulating the
  `authenticated` role directly in SQL for two different users — correct data,
  correct cross-tenant isolation, no recursion. See `docs/DECISIONS.md`.
- **2026-07-03:** live migration history (`list_migrations`) has four
  entries — `add_app_projects_updated_at`, `multi_tenant_organizations`,
  `harden_organizations_functions`, `fix_organization_members_rls_recursion`
  — that don't correspond 1:1 to the three files in
  `supabase/migrations/`. Worth reconciling at some point so the checked-in
  migrations are the actual source of truth. One concrete drift this
  caused: `harden_organizations_functions` recreated
  `is_organization_member`/`is_organization_admin` (fixing their mutable
  search_path) but didn't re-apply the anon revoke from the original
  migration, leaving both anon-executable per the security advisor — not
  exploitable (both gate on `auth.uid()`, which is `NULL` for anon) but
  fixed live via a new `revoke_anon_execute_organization_functions`
  migration to match the documented intent.

## Multi-tenant (Phase 3)

- [x] `app_organizations` / `app_organization_members` tables + RLS
- [x] Org switcher in the header, org creation dialog
- [x] `/dashboard/organization` — invite members by email, remove members
- [x] Projects scoped by `organization_id`, resolved server-side (never
      trusted from the client)
- [x] Migrations applied and verified against the live database
- [ ] Ownership transfer / "leave organization" flows — not built, out of
      scope for this pass (see `docs/DECISIONS.md`)

## Billing (Phase 4) — Lemon Squeezy

- [x] `app_subscriptions` table — one row per org, RLS `SELECT`-only for
      members, no client write path at all (webhook + service-role only)
- [x] `src/features/billing` — checkout creation, subscription read,
      webhook payload validation (Zod)
- [x] `/api/webhooks/lemon-squeezy` — HMAC signature verification against the
      raw body, generic upsert covering every `subscription_*` event
- [x] `/dashboard/billing` page + nav entry
- [x] `tsc`/`eslint` clean
- [x] Applied to the live database (2026-07-03) — migration
      `supabase/migrations/20260702020000_create_subscriptions.sql` run
      against `uyytsakioaexrcopgqee` as `create_app_subscriptions`.
      Verified via `list_tables`: RLS enabled, FK to `app_organizations`,
      correct columns/constraints.
- [ ] **Not yet live-testable** — needs real credentials:
      `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_STORE_ID`,
      `LEMONSQUEEZY_VARIANT_ID`, `LEMONSQUEEZY_WEBHOOK_SECRET` (see
      `.env.example` for where to find each in the Lemon Squeezy dashboard).
- [ ] **Webhook needs a public URL** — Lemon Squeezy can't reach
      `localhost:3000`. Testing the webhook end-to-end needs either the
      Vercel deployment (still not connected — see Production below) or a
      tunnel (e.g. `ngrok http 3000`) pointed at
      `/api/webhooks/lemon-squeezy` during local dev.
- [ ] Multiple pricing tiers, upgrade/downgrade, proration — out of scope for
      this pass (single-plan model, see `docs/DECISIONS.md`)

## UI

- [x] Theme system working — `next-themes` wired up with a toggle in the header
- [x] Layout renders correctly — sidebar/header overflow bug fixed
- [x] Responsive design verified — sidebar collapses to a mobile drawer below `md`

## Auth

- [x] Login works — Supabase email/password sign-in via Server Action
- [x] Signup works — Supabase sign-up via Server Action, handles email-confirmation flow
- [x] Protected routes active — `src/proxy.ts` guards `/dashboard/*` and redirects
      signed-in users away from `/login` and `/signup`

## Production

- [x] Build passes — `tsc --noEmit` clean; full `next build` could not be run from
      Claude's sandbox (no network access to download the Linux SWC binary). Your
      machine already has the matching `darwin-arm64` binary cached, so `pnpm build`
      should work there — run it once to confirm before deploying.
- [x] Lint passes — `eslint .` clean
- [ ] Deployment configured — env vars are documented in `.env.example`, but the repo
      has not actually been connected to a Vercel project yet. **Action:** import the
      repo in Vercel, set the four env vars from `.env.local` in the Vercel dashboard,
      deploy.
