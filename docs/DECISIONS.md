# Architectural Decisions

This file tracks key decisions made during development.

Format:

- Date
- Decision
- Reason
- Alternatives considered

---

## 2026-07-02 — Multi-tenant model: organizations as the tenancy boundary

**Decision:** Introduced `app_organizations` + `app_organization_members` tables.
`app_projects` (and every future feature table) is scoped by `organization_id`,
not `user_id`. `user_id` is retained on `app_projects` as a "created by" audit
column only — it is no longer the access-control boundary.

**Reason:** Phase 3 of the roadmap calls for an org/workspace model. Scoping by
organization from the start avoids a second painful migration later, and it's
the shape almost every real SaaS product needs (teams, shared data, roles).

**How "current organization" is resolved:** an `active_org_id` cookie
(httpOnly, set by `switchOrganizationAction`/`createOrganizationAction`) is a
*preference only*, never a security boundary. Every read/write is still
authorized by Supabase RLS against the requesting user's membership rows, so a
tampered cookie can at worst show an empty/wrong view — never someone else's
data.

**Roles:** `owner | admin | member`, plain `text` + `check` constraint rather
than a Postgres enum, to keep adding a role a plain migration instead of an
enum-alteration. Only owners/admins can invite or remove members; the owner
row itself can't be removed (no ownership-transfer flow yet — out of scope for
this pass).

**Invites:** simplified — no pending-invite/accept-by-token flow. Inviting by
email resolves an existing user via a `SECURITY DEFINER` Postgres function
(`get_user_id_by_email`) and adds them directly. If no account exists yet, the
inviter is told the person needs to sign up first. A proper invite-token flow
is a reasonable future iteration but adds meaningfully more surface area
(email delivery, token expiry, accept/decline UI).

**Alternatives considered:**
- Keep `user_id`-only scoping and bolt on sharing later — rejected, this is
  exactly the kind of retrofit BlueprintOS's "decide once" philosophy is
  meant to avoid.
- Client-supplied `organization_id` on mutations — rejected per the framework
  guidance on Server Actions: a client may say *which* resource to act on, but
  never supply ownership/scope. `organization_id` is always resolved
  server-side from the authenticated session.

---

## 2026-07-02 — Deployed to a shared Supabase project, not a dedicated one

**Decision:** The Supabase project wired into `.env.local` (`uyytsakioaexrcopgqee`,
"lunchbreak-ai") is shared with an unrelated, pre-existing production app.
Confirmed explicitly with the user before running any migration against it;
proceeded on the user's instruction to "not break what is currently there."

**Reason:** Rather than assume a dedicated project or silently refuse, the
tradeoff (isolation vs. velocity) was surfaced and the user made the call.

**What this constrains going forward:** every future migration against this
project must be additive/namespaced under `app_*` and reviewed for impact on
the unrelated schema before applying — this is no longer a disposable
dev database. Corrective schema fixes here intentionally avoided tightening
pre-existing columns (`app_projects.user_id`/`created_at` stayed nullable)
rather than risk breaking whatever the other app assumes about that table.

---

## 2026-07-02 — Membership checks in RLS policies must go through a SECURITY DEFINER function, never a direct self-join

**Decision:** `app_organization_members`'s RLS policies (and anything that
needs to ask "is this user a member/admin of this org?") call
`public.is_organization_member(org_id)` / `public.is_organization_admin(org_id)`
— both `SECURITY DEFINER` — instead of writing `exists (select 1 from
app_organization_members ...)` inline inside a policy on that same table.

**Reason:** a policy on table T that queries T again causes Postgres to
re-apply that same policy to the inner query, which queries T again, forever
— `42P17: infinite recursion detected in policy for relation`. This hit in
production the moment a real user signed in. It was missed during initial
verification because the verification queries ran through the Supabase MCP's
`execute_sql`, which uses elevated access that bypasses RLS entirely — it
never exercised the policy the way a real `authenticated`-role request does.
Lesson: when verifying RLS, simulate the actual role (`set local role
authenticated; set local request.jwt.claims = '{"sub": "<uuid>"}'`), not just
a privileged connection.

A `SECURITY DEFINER` function breaks the cycle because it executes as its
owner (the table owner), which bypasses RLS for the query *inside* the
function — the outer policy is never re-invoked.

**Alternatives considered:**
- Denormalizing role checks (e.g. a `user_organizations` materialized cache) —
  more moving parts than a starter template needs; revisit if this becomes a
  real performance bottleneck.
- `SECURITY INVOKER` with a `unique` self-join hint — doesn't avoid the
  recursion; the invoker still re-triggers the same policy.

---

## 2026-07-02 — Billing: Lemon Squeezy over Stripe, organization-scoped, webhook-only writes

**Decision:** Phase 4 billing uses Lemon Squeezy, not Stripe (the roadmap's
original placeholder) — the user already runs Lemon Squeezy for other
products. `app_subscriptions` is one row per organization (`organization_id`
is `unique`); the row is upserted wholesale on every relevant webhook rather
than reasoning about individual field diffs.

**Reason for organization-scoping:** billing is naturally a tenant-level
concept once an org model exists — one org, one subscription, shared by every
member. Scoping it to `user_id` instead would fight the multi-tenant model
built in Phase 3.

**Reason for webhook-only writes:** `app_subscriptions` has RLS `SELECT` for
org members and deliberately *no* `INSERT`/`UPDATE`/`DELETE` policies for
`anon`/`authenticated` at all. The only writer is the webhook route handler,
using the service-role client (which bypasses RLS entirely). A client can
never move its own org into a fake "active" state — the only way that row
changes is a signature-verified request that actually came from Lemon
Squeezy. Checkout creation follows the same rule from the framework's Server
Actions guidance as the org model did: the client says "start a checkout for
my org," never "mark my org as subscribed."

**Reason for the Route Handler:** `docs/API_GUIDELINES.md` explicitly carves
out webhooks as a sanctioned Route Handler use case — this isn't a deviation
from "Server Actions first," it's the documented exception. Signature
verification reads the *raw* request body via `request.text()` before any
JSON parsing, since Lemon Squeezy signs the exact bytes it sent.

**Reason for `fetch` over the official SDK:** package installs in this
session's sandbox proved unreliable (`node_modules` is linked to a pnpm store
path on the user's actual machine, not this environment), so anything
requiring a new dependency couldn't be verified here. Lemon Squeezy's API is
a small, well-documented JSON:API surface — direct `fetch` calls avoid the
dependency entirely, which also fits "avoid unnecessary dependencies."

**Reason for a feature-local env accessor (`src/features/billing/env.ts`)
instead of `src/lib/env/env.ts`:** the latter is evaluated eagerly at module
load — a missing var there crashes the whole app. Billing must be removable
without breaking the rest of the system, so its config is only read (and only
throws) when a billing action actually runs.

**Scope not built:** multiple pricing tiers, upgrade/downgrade between plans,
proration, usage-based billing, and a self-serve plan-change UI. The user
confirmed a single-plan model for this pass; the schema (`variant_id` as a
plain column, not a foreign key to a plans table) can grow into tiers later
without a rewrite, but that UI doesn't exist yet.
