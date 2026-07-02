# Changelog

All notable changes will be documented here.

Format:

## [version] - date

### Added

### Changed

### Fixed

---

## [0.1.1] - 2026-07-02

### Added

- Real Supabase email/password auth (`src/features/auth`): login, signup, logout
  Server Actions with Zod validation and React Hook Form.
- `supabase/migrations/20260702000000_create_app_projects.sql` — `app_projects`
  table with RLS policies, indexes, and an `updated_at` trigger.
- Typed `Database` schema (`src/types/database.ts`) wired into all three Supabase
  clients (server, browser, admin).
- Dark mode via `next-themes`, with a toggle in the dashboard header.
- Responsive mobile navigation drawer (accessible, radix `Dialog`-based).
- `src/proxy.ts` replacing the deprecated `middleware.ts` convention, guarding
  `/dashboard/*` and redirecting authenticated users away from `/login`/`/signup`.

### Changed

- Moved the Projects route to `/dashboard/projects` to match `config/navigation.ts`
  and the auth proxy's matcher (previously lived at `/projects`, unprotected).
- Projects feature: Server Actions now return typed results instead of throwing;
  form uses React Hook Form + Zod; list has proper types, empty state, and
  formatted dates.
- Dashboard `AppShell` layout rebuilt to prevent horizontal/vertical overflow
  (`h-screen overflow-hidden`, sticky header, contained scroll region).
- Replaced the default create-next-app landing page with a branded one.

### Fixed

- Duplicate `ProjectsPage` function names on the Settings and Users stub pages.
- Removed a second, untyped `cn()` utility duplicate (`lib/utils/cn.ts`).
- Sidebar had no responsive handling, which contributed to the shell overflowing
  and hiding the header/sidebar on smaller viewports.

---

## [0.2.0] - 2026-07-02

### Added

- Multi-tenant / organization model (Phase 3): `src/features/organizations`
  (actions/services/validation/components/types).
- `supabase/migrations/20260702010000_create_organizations.sql` —
  `app_organizations` + `app_organization_members`, self-referencing RLS
  membership policies, a `SECURITY DEFINER get_user_id_by_email()` function
  for invites, and an idempotent backfill that gives every existing user a
  default organization and reassigns their existing projects to it.
- Org switcher (header dropdown) + "create organization" dialog.
- `/dashboard/organization` — invite members by email, assign admin/member
  roles, remove members (owner protected from removal).
- `src/components/ui/dropdown-menu.tsx` (new shadcn-style primitive).
- `docs/DECISIONS.md` entry explaining the tenancy model and why the active
  organization is resolved server-side rather than trusted from the client.

### Changed

- `app_projects` is now scoped by `organization_id` instead of `user_id`
  alone; `user_id` is retained as a "created by" audit column only.
- Projects Server Actions resolve the active organization from an httpOnly
  cookie + membership check — an organization id is never accepted directly
  from the client.

---

## [0.2.1] - 2026-07-02

### Fixed — live verification against the connected Supabase project

- Applied both migrations to the live database via the Supabase MCP connector
  (tracked as `add_app_projects_updated_at`, `multi_tenant_organizations`,
  `harden_organizations_functions`).
- Discovered and corrected schema drift: the live `app_projects` table
  pre-existed this repo with no `updated_at` column and no tracked migration
  history. Added the column and trigger without altering the pre-existing
  (nullable) `user_id`/`created_at` columns.
- Discovered and removed three legacy, differently-named RLS policies on
  `app_projects` that would otherwise have remained active alongside the new
  org-scoped ones — notably an old `UPDATE` policy with no `WITH CHECK`
  restricting `organization_id`, which would have let a project's creator move
  it into an organization they don't belong to.
- Fixed two Supabase security-advisor findings introduced by the new
  migration: `get_user_id_by_email` was callable by unauthenticated (`anon`)
  requests by default (Supabase auto-grants `EXECUTE` on new public-schema
  functions) — revoked down to `authenticated` only; `set_updated_at` had a
  mutable `search_path` — pinned to `public`.
- `src/types/database.ts`: `app_projects.user_id` and `created_at` corrected
  to `string | null`, matching the live (pre-existing, intentionally
  untightened) column constraints rather than assuming the migration file's
  intended shape.

---

## [0.2.2] - 2026-07-02

### Fixed — critical: infinite recursion in organization RLS policies (42P17)

Signing in immediately threw `42P17: infinite recursion detected in policy for
relation "app_organization_members"`. The "team roster" RLS pattern used in
`app_organization_members`'s policies (a policy on a table querying that same
table in a subquery) causes Postgres to re-apply the same policy to the
subquery's own access, which re-triggers it again — this is a well-known
Supabase RLS trap, and my earlier claim in `docs/DECISIONS.md` that this
pattern was safe was wrong. It only went unnoticed during verification
because the Supabase MCP's `execute_sql` runs with elevated access that
bypasses RLS, unlike the app's real `authenticated`-role requests.

**Fix:** added `public.is_organization_member()` / `public.is_organization_admin()`,
both `SECURITY DEFINER` functions that check membership. Being `SECURITY
DEFINER`, their internal query runs as the function owner (the table owner),
which bypasses RLS for that one query — breaking the recursion. Every policy
on `app_organization_members`, `app_organizations`, and `app_projects` that
previously did a direct self-referencing `exists (...)` subquery now calls
one of these functions instead. Also revoked `anon` execute on both (Supabase
auto-grants new public-schema functions to `anon`/`authenticated` by default).

**Fixed in two places:**
1. Applied live via a new migration (`fix_organization_members_rls_recursion`)
   against the connected project, verified by simulating real `authenticated`-role
   requests (not just elevated `execute_sql` access) for two different users —
   correct data, correct isolation, no recursion.
2. Baked directly into `supabase/migrations/20260702010000_create_organizations.sql`
   so a fresh install never hits this — this was a bug in the migration itself,
   not environment-specific drift.

---

## [0.3.0] - 2026-07-02

### Added — Billing (Phase 4), Lemon Squeezy

- `src/features/billing` (actions/services/validation/types/components):
  Lemon Squeezy checkout creation, subscription reads, and webhook payload
  validation. Single-plan model per the user's requirements.
- `supabase/migrations/20260702020000_create_subscriptions.sql` —
  `app_subscriptions`, one row per organization. RLS: members can `SELECT`;
  deliberately no `INSERT`/`UPDATE`/`DELETE` policies at all for
  `anon`/`authenticated` — the only writer is the webhook handler via the
  service-role client.
- `src/app/api/webhooks/lemon-squeezy/route.ts` — verifies the `X-Signature`
  HMAC against the *raw* request body (read before any JSON parsing), then
  generically upserts the subscription row for every `subscription_*` event
  (created, updated, cancelled, resumed, expired, paused, unpaused,
  payment_failed, payment_success, payment_recovered) — they all carry the
  full current subscription object, so one upsert path covers all of them.
  This is the framework's sanctioned Route Handler exception (external
  webhook), not a deviation from "Server Actions first."
- `src/features/billing/env.ts` — feature-local, lazily-read env accessor
  (`LEMONSQUEEZY_API_KEY`/`STORE_ID`/`VARIANT_ID`/`WEBHOOK_SECRET`), separate
  from `lib/env/env.ts` so a missing billing config can't take down the rest
  of the app — billing stays a removable feature.
- `/dashboard/billing` page + nav entry — shows plan/status, a "Manage
  billing" link (Lemon Squeezy customer portal) once subscribed, or an
  "Upgrade" button that redirects to a Lemon Squeezy checkout otherwise.
- `.env.example` updated with the four billing vars and where to find each in
  the Lemon Squeezy dashboard.

### Not done in this pass

- Migration not yet applied to the live database, and the feature isn't
  live-testable without real Lemon Squeezy credentials and (for webhooks) a
  public URL — see `docs/PROJECT_CHECKLIST.md`.
- Multiple pricing tiers, upgrade/downgrade between plans, proration,
  usage-based billing — see `docs/DECISIONS.md` for what the current schema
  can and can't absorb without a rewrite.

See `docs/DECISIONS.md` for the corrected explanation of why this pattern
recurses and why the function-based fix breaks the cycle.
