-- Feature: organizations (multi-tenant / org model — BlueprintOS Phase 3)
-- Tables: app_organizations, app_organization_members
-- Also: scopes app_projects to organization_id instead of user_id alone.
--
-- Standard: docs/DATABASE_STANDARDS.md
--   - tables -> plural snake_case
--   - columns -> snake_case
--   - ids -> uuid primary keys
--   - RLS enabled by default
--   - user_id or org_id required on all rows

-- ---------------------------------------------------------------------------
-- app_organizations
-- ---------------------------------------------------------------------------

create table if not exists public.app_organizations (
	id uuid primary key default gen_random_uuid(),
	name text not null check (char_length(name) >= 2),
	owner_id uuid not null references auth.users (id) on delete cascade,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

comment on table public.app_organizations is 'Tenant / workspace boundary (BlueprintOS multi-tenant model).';

drop trigger if exists app_organizations_set_updated_at on public.app_organizations;
create trigger app_organizations_set_updated_at
	before update on public.app_organizations
	for each row
	execute function public.set_updated_at();

alter table public.app_organizations enable row level security;

-- ---------------------------------------------------------------------------
-- app_organization_members
-- ---------------------------------------------------------------------------

create table if not exists public.app_organization_members (
	id uuid primary key default gen_random_uuid(),
	organization_id uuid not null references public.app_organizations (id) on delete cascade,
	user_id uuid not null references auth.users (id) on delete cascade,
	role text not null default 'member' check (role in ('owner', 'admin', 'member')),
	created_at timestamptz not null default now(),
	unique (organization_id, user_id)
);

comment on table public.app_organization_members is 'Membership + role of a user within an organization.';

create index if not exists app_organization_members_user_id_idx
	on public.app_organization_members (user_id);
create index if not exists app_organization_members_organization_id_idx
	on public.app_organization_members (organization_id);

alter table public.app_organization_members enable row level security;

-- ---------------------------------------------------------------------------
-- Membership-check helpers.
--
-- IMPORTANT: app_organization_members' own RLS policies need to check
-- "is auth.uid() a member of this org?" — but a policy that queries
-- app_organization_members from within itself causes Postgres to re-apply
-- the same policy to that inner query, which re-triggers it again:
-- infinite recursion ("42P17: infinite recursion detected in policy for
-- relation"). SECURITY DEFINER functions break the cycle: they run as the
-- function owner (the table owner), which bypasses RLS for the query
-- *inside* the function, so the outer policy is never re-invoked.
-- ---------------------------------------------------------------------------

create or replace function public.is_organization_member(target_organization_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
	select exists (
		select 1
		from public.app_organization_members m
		where m.organization_id = target_organization_id
			and m.user_id = auth.uid()
	);
$$;

create or replace function public.is_organization_admin(target_organization_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
	select exists (
		select 1
		from public.app_organization_members m
		where m.organization_id = target_organization_id
			and m.user_id = auth.uid()
			and m.role in ('owner', 'admin')
	);
$$;

-- Supabase auto-grants EXECUTE on new public-schema functions to
-- anon/authenticated/service_role by default privileges. These functions
-- gate access, so restrict them to signed-in users only.
revoke all on function public.is_organization_member(uuid) from public;
revoke execute on function public.is_organization_member(uuid) from anon;
grant execute on function public.is_organization_member(uuid) to authenticated;

revoke all on function public.is_organization_admin(uuid) from public;
revoke execute on function public.is_organization_admin(uuid) from anon;
grant execute on function public.is_organization_admin(uuid) to authenticated;

-- A user may see membership rows for any organization they themselves belong to.
drop policy if exists "app_organization_members_select" on public.app_organization_members;
create policy "app_organization_members_select"
	on public.app_organization_members
	for select
	using (public.is_organization_member(organization_id));

-- Insert is allowed when either:
--   (a) a user is adding themselves as the owner of an organization they just
--       created (bootstrap case — no membership row exists yet), or
--   (b) an existing owner/admin of the organization is adding someone else.
drop policy if exists "app_organization_members_insert" on public.app_organization_members;
create policy "app_organization_members_insert"
	on public.app_organization_members
	for insert
	with check (
		(
			auth.uid() = user_id
			and exists (
				select 1
				from public.app_organizations o
				where o.id = organization_id
					and o.owner_id = auth.uid()
			)
		)
		or public.is_organization_admin(organization_id)
	);

drop policy if exists "app_organization_members_update" on public.app_organization_members;
create policy "app_organization_members_update"
	on public.app_organization_members
	for update
	using (public.is_organization_admin(organization_id))
	with check (public.is_organization_admin(organization_id));

drop policy if exists "app_organization_members_delete" on public.app_organization_members;
create policy "app_organization_members_delete"
	on public.app_organization_members
	for delete
	using (public.is_organization_admin(organization_id));

-- app_organizations policies (depend on the helper functions above).
drop policy if exists "app_organizations_select" on public.app_organizations;
create policy "app_organizations_select"
	on public.app_organizations
	for select
	using (public.is_organization_member(id));

drop policy if exists "app_organizations_insert" on public.app_organizations;
create policy "app_organizations_insert"
	on public.app_organizations
	for insert
	with check (auth.uid() = owner_id);

drop policy if exists "app_organizations_update" on public.app_organizations;
create policy "app_organizations_update"
	on public.app_organizations
	for update
	using (auth.uid() = owner_id)
	with check (auth.uid() = owner_id);

drop policy if exists "app_organizations_delete" on public.app_organizations;
create policy "app_organizations_delete"
	on public.app_organizations
	for delete
	using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- Lookup function for invites: resolve a user id from an email address.
-- SECURITY DEFINER because `auth.users` is not directly queryable by the
-- `authenticated` role. Only returns an id — never exposes the users table.
-- ---------------------------------------------------------------------------

create or replace function public.get_user_id_by_email(lookup_email text)
returns uuid
language sql
security definer
set search_path = public
stable
as $$
	select id from auth.users where email = lookup_email limit 1;
$$;

-- Supabase auto-grants EXECUTE on new public-schema functions to anon too —
-- revoke it, otherwise unauthenticated requests can enumerate which emails
-- have an account.
revoke all on function public.get_user_id_by_email(text) from public;
revoke execute on function public.get_user_id_by_email(text) from anon;
grant execute on function public.get_user_id_by_email(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Backfill: give every existing user a default personal organization, and
-- reassign their existing projects to it. Idempotent — safe to re-run.
-- ---------------------------------------------------------------------------

with new_orgs as (
	insert into public.app_organizations (name, owner_id)
	select
		coalesce(nullif(split_part(u.email, '@', 1), ''), 'Personal') || '''s Workspace',
		u.id
	from auth.users u
	where not exists (
		select 1 from public.app_organization_members m where m.user_id = u.id
	)
	returning id, owner_id
)
insert into public.app_organization_members (organization_id, user_id, role)
select id, owner_id, 'owner' from new_orgs;

-- ---------------------------------------------------------------------------
-- Scope app_projects to an organization.
-- ---------------------------------------------------------------------------

alter table public.app_projects
	add column if not exists organization_id uuid references public.app_organizations (id) on delete cascade;

comment on column public.app_projects.user_id is
	'Creator of the project (audit trail). Tenancy scope is organization_id.';

-- Backfill existing projects onto their creator's (owner) default org.
update public.app_projects p
set organization_id = m.organization_id
from public.app_organization_members m
where p.organization_id is null
	and m.user_id = p.user_id
	and m.role = 'owner';

alter table public.app_projects
	alter column organization_id set not null;

create index if not exists app_projects_organization_id_idx
	on public.app_projects (organization_id);
create index if not exists app_projects_organization_id_created_at_idx
	on public.app_projects (organization_id, created_at desc);

-- Replace user-scoped policies with organization-scoped ones.
drop policy if exists "app_projects_select_own" on public.app_projects;
drop policy if exists "app_projects_insert_own" on public.app_projects;
drop policy if exists "app_projects_update_own" on public.app_projects;
drop policy if exists "app_projects_delete_own" on public.app_projects;

drop policy if exists "app_projects_select_org" on public.app_projects;
create policy "app_projects_select_org"
	on public.app_projects
	for select
	using (public.is_organization_member(organization_id));

drop policy if exists "app_projects_insert_org" on public.app_projects;
create policy "app_projects_insert_org"
	on public.app_projects
	for insert
	with check (user_id = auth.uid() and public.is_organization_member(organization_id));

drop policy if exists "app_projects_update_org" on public.app_projects;
create policy "app_projects_update_org"
	on public.app_projects
	for update
	using (public.is_organization_member(organization_id))
	with check (public.is_organization_member(organization_id));

drop policy if exists "app_projects_delete_org" on public.app_projects;
create policy "app_projects_delete_org"
	on public.app_projects
	for delete
	using (public.is_organization_member(organization_id));
