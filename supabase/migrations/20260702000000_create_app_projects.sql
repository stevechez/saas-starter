-- Feature: projects
-- Table: app_projects
--
-- Standard: docs/DATABASE_STANDARDS.md
--   - tables -> plural snake_case
--   - columns -> snake_case
--   - ids -> uuid primary keys
--   - RLS enabled by default
--   - user_id required on all rows

create table if not exists public.app_projects (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references auth.users (id) on delete cascade,
	name text not null check (char_length(name) >= 2),
	description text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

comment on table public.app_projects is 'Projects feature reference implementation (BlueprintOS).';

create index if not exists app_projects_user_id_idx on public.app_projects (user_id);
create index if not exists app_projects_user_id_created_at_idx on public.app_projects (user_id, created_at desc);

-- Keep updated_at current on every row update.
-- search_path is pinned (rather than left mutable) so this function always
-- resolves `public.*` regardless of the caller's session search_path.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;

drop trigger if exists app_projects_set_updated_at on public.app_projects;
create trigger app_projects_set_updated_at
	before update on public.app_projects
	for each row
	execute function public.set_updated_at();

-- Row Level Security: every row is scoped to its owning user.
alter table public.app_projects enable row level security;

drop policy if exists "app_projects_select_own" on public.app_projects;
create policy "app_projects_select_own"
	on public.app_projects
	for select
	using (auth.uid() = user_id);

drop policy if exists "app_projects_insert_own" on public.app_projects;
create policy "app_projects_insert_own"
	on public.app_projects
	for insert
	with check (auth.uid() = user_id);

drop policy if exists "app_projects_update_own" on public.app_projects;
create policy "app_projects_update_own"
	on public.app_projects
	for update
	using (auth.uid() = user_id)
	with check (auth.uid() = user_id);

drop policy if exists "app_projects_delete_own" on public.app_projects;
create policy "app_projects_delete_own"
	on public.app_projects
	for delete
	using (auth.uid() = user_id);
