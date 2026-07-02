-- Feature: billing (BlueprintOS Phase 4)
-- Table: app_subscriptions
-- Provider: Lemon Squeezy
--
-- Standard: docs/DATABASE_STANDARDS.md
--   - tables -> plural snake_case
--   - columns -> snake_case
--   - ids -> uuid primary keys
--   - RLS enabled by default
--   - user_id or org_id required on all rows
--
-- One row per organization (organization_id is UNIQUE). A resubscribe after
-- cancellation overwrites the row with the new Lemon Squeezy subscription id
-- rather than creating a new row — this app only ever cares about the
-- *current* subscription state per org, not historical subscription objects.

create table if not exists public.app_subscriptions (
	id uuid primary key default gen_random_uuid(),
	organization_id uuid not null unique references public.app_organizations (id) on delete cascade,
	lemon_squeezy_customer_id text,
	lemon_squeezy_subscription_id text unique,
	lemon_squeezy_order_id text,
	variant_id text,
	product_name text,
	variant_name text,
	status text not null check (
		status in ('on_trial', 'active', 'paused', 'past_due', 'unpaid', 'cancelled', 'expired')
	),
	renews_at timestamptz,
	ends_at timestamptz,
	trial_ends_at timestamptz,
	customer_portal_url text,
	update_payment_method_url text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

comment on table public.app_subscriptions is
	'Lemon Squeezy subscription state per organization (BlueprintOS billing, Phase 4). Written only by the Lemon Squeezy webhook handler via the service-role client — never client-writable.';

drop trigger if exists app_subscriptions_set_updated_at on public.app_subscriptions;
create trigger app_subscriptions_set_updated_at
	before update on public.app_subscriptions
	for each row
	execute function public.set_updated_at();

alter table public.app_subscriptions enable row level security;

-- Org members can see their own organization's billing state.
drop policy if exists "app_subscriptions_select" on public.app_subscriptions;
create policy "app_subscriptions_select"
	on public.app_subscriptions
	for select
	using (public.is_organization_member(organization_id));

-- Intentionally no INSERT/UPDATE/DELETE policies for anon/authenticated:
-- writes only happen server-side via the service-role client (which bypasses
-- RLS) from the Lemon Squeezy webhook handler. Nothing in the client-facing
-- app can create or modify a subscription record directly.
