create extension if not exists pgcrypto;

do $$
begin
  create type public.organization_role as enum (
    'owner', 'admin', 'editor', 'reporter', 'designer', 'freelancer', 'advertiser', 'subscriber'
  );
exception when duplicate_object then null;
end $$;

do $$
begin
  create type public.story_status as enum (
    'pitch', 'assigned', 'draft', 'in_review', 'copy_edit', 'fact_check', 'ready', 'scheduled', 'published', 'archived'
  );
exception when duplicate_object then null;
end $$;

do $$
begin
  create type public.style_rule_severity as enum ('critical', 'warning', 'suggestion');
exception when duplicate_object then null;
end $$;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  owner_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_role not null default 'reporter',
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  publication_type text not null check (publication_type in ('newspaper', 'phonebook', 'lifestyle', 'digital', 'newsletter')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  publication_id uuid references public.publications(id) on delete cascade,
  name text not null,
  slug text not null,
  created_at timestamptz not null default now(),
  unique (organization_id, publication_id, slug)
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  slug text,
  dek text,
  body text,
  status public.story_status not null default 'pitch',
  channel text not null default 'digital',
  publication_id uuid references public.publications(id) on delete set null,
  section_id uuid references public.sections(id) on delete set null,
  author_id uuid references auth.users(id) on delete set null,
  editor_id uuid references auth.users(id) on delete set null,
  due_at timestamptz,
  publish_at timestamptz,
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.story_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  version_number integer not null,
  title text not null,
  dek text,
  body text,
  change_summary text,
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (story_id, version_number)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  story_id uuid references public.stories(id) on delete cascade,
  assigned_to uuid references auth.users(id) on delete set null,
  assigned_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  assignment_type text not null default 'story',
  status text not null default 'open',
  brief text,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  bucket_id text not null default 'publication-assets',
  storage_path text not null,
  title text not null,
  caption text,
  credit text,
  license_notes text,
  mime_type text,
  file_size bigint,
  uploaded_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bucket_id, storage_path)
);

create table if not exists public.content_pairings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  asset_id uuid references public.assets(id) on delete restrict,
  related_story_id uuid references public.stories(id) on delete restrict,
  role text not null,
  sort_order integer not null default 0,
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  check (asset_id is not null or related_story_id is not null)
);

create unique index if not exists content_pairings_one_hero_idx
  on public.content_pairings (story_id, role)
  where role = 'hero_image';

create table if not exists public.freelancer_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  specialties text[] not null default '{}',
  rate_type text not null default 'flat',
  default_rate numeric(12, 2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.freelancer_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  freelancer_id uuid not null references public.freelancer_profiles(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete set null,
  fee numeric(12, 2),
  status text not null default 'assigned',
  submission_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.print_editions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  publication_id uuid references public.publications(id) on delete set null,
  name text not null,
  edition_date date not null,
  press_deadline timestamptz,
  status text not null default 'planning',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.print_pages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  edition_id uuid not null references public.print_editions(id) on delete cascade,
  page_number integer not null,
  section_name text,
  status text not null default 'open',
  proof_asset_id uuid references public.assets(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (edition_id, page_number)
);

create table if not exists public.advertisers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  contact_name text,
  contact_email text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.classified_listings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  category text not null,
  body text not null,
  status text not null default 'draft',
  starts_at date,
  ends_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.phonebook_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  business_name text not null,
  category text not null,
  phone text,
  email text,
  address text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.style_guide_rules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  category text not null,
  rule_type text not null default 'contextual',
  pattern text,
  guidance text not null,
  replacement text,
  severity public.style_rule_severity not null default 'warning',
  enabled boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.proofreading_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  story_id uuid references public.stories(id) on delete set null,
  story_version_id uuid references public.story_versions(id) on delete set null,
  requested_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  content_type text not null,
  model text not null,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.proofreading_issues (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.proofreading_runs(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  rule_id uuid references public.style_guide_rules(id) on delete set null,
  severity public.style_rule_severity not null,
  original_text text not null,
  suggestion text not null,
  explanation text not null,
  confidence numeric(4, 3) not null check (confidence >= 0 and confidence <= 1),
  position jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_usage_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  feature text not null,
  model text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_org_member(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = target_organization_id
      and om.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(target_organization_id uuid, allowed_roles public.organization_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = target_organization_id
      and om.user_id = auth.uid()
      and om.role = any(allowed_roles)
  );
$$;

create or replace function public.add_owner_membership()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.organization_members (organization_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (organization_id, user_id) do nothing;
  return new;
end;
$$;

create or replace function public.storage_organization_id(path text)
returns uuid
language plpgsql
immutable
as $$
begin
  return split_part(path, '/', 1)::uuid;
exception when invalid_text_representation then
  return null;
end;
$$;

drop trigger if exists organizations_owner_membership on public.organizations;
create trigger organizations_owner_membership
after insert on public.organizations
for each row execute function public.add_owner_membership();

do $$
declare
  target_table text;
begin
  foreach target_table in array array[
    'organizations', 'organization_members', 'publications', 'sections', 'stories', 'story_versions',
    'assignments', 'assets', 'content_pairings', 'freelancer_profiles', 'freelancer_assignments',
    'print_editions', 'advertisers', 'classified_listings', 'phonebook_entries', 'style_guide_rules'
  ]
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', target_table, target_table);
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', target_table, target_table);
  end loop;
end $$;

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.publications enable row level security;
alter table public.sections enable row level security;
alter table public.stories enable row level security;
alter table public.story_versions enable row level security;
alter table public.assignments enable row level security;
alter table public.assets enable row level security;
alter table public.content_pairings enable row level security;
alter table public.freelancer_profiles enable row level security;
alter table public.freelancer_assignments enable row level security;
alter table public.print_editions enable row level security;
alter table public.print_pages enable row level security;
alter table public.advertisers enable row level security;
alter table public.classified_listings enable row level security;
alter table public.phonebook_entries enable row level security;
alter table public.style_guide_rules enable row level security;
alter table public.proofreading_runs enable row level security;
alter table public.proofreading_issues enable row level security;
alter table public.ai_usage_events enable row level security;
alter table public.audit_events enable row level security;

drop policy if exists "Organizations are visible to members" on public.organizations;
create policy "Organizations are visible to members" on public.organizations
for select using (public.is_org_member(id));

drop policy if exists "Users can create organizations they own" on public.organizations;
create policy "Users can create organizations they own" on public.organizations
for insert with check (owner_id = auth.uid());

drop policy if exists "Admins can update organizations" on public.organizations;
create policy "Admins can update organizations" on public.organizations
for update using (public.has_org_role(id, array['owner', 'admin']::public.organization_role[]))
with check (public.has_org_role(id, array['owner', 'admin']::public.organization_role[]));

drop policy if exists "Members are visible inside organization" on public.organization_members;
create policy "Members are visible inside organization" on public.organization_members
for select using (public.is_org_member(organization_id));

drop policy if exists "Admins manage organization members" on public.organization_members;
create policy "Admins manage organization members" on public.organization_members
for all using (public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[]))
with check (public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[]));

do $$
declare
  target_table text;
begin
  foreach target_table in array array[
    'publications', 'sections', 'stories', 'story_versions', 'assignments', 'assets', 'content_pairings',
    'freelancer_profiles', 'freelancer_assignments', 'print_editions', 'print_pages', 'advertisers',
    'classified_listings', 'phonebook_entries', 'style_guide_rules', 'proofreading_runs', 'proofreading_issues',
    'ai_usage_events', 'audit_events'
  ]
  loop
    execute format('drop policy if exists "Tenant read" on public.%I', target_table);
    execute format('create policy "Tenant read" on public.%I for select using (public.is_org_member(organization_id))', target_table);
    execute format('drop policy if exists "Tenant insert" on public.%I', target_table);
    execute format('create policy "Tenant insert" on public.%I for insert with check (public.is_org_member(organization_id))', target_table);
    execute format('drop policy if exists "Tenant update" on public.%I', target_table);
    execute format('create policy "Tenant update" on public.%I for update using (public.has_org_role(organization_id, array[''owner'', ''admin'', ''editor'', ''designer'']::public.organization_role[])) with check (public.has_org_role(organization_id, array[''owner'', ''admin'', ''editor'', ''designer'']::public.organization_role[]))', target_table);
    execute format('drop policy if exists "Tenant delete" on public.%I', target_table);
    execute format('create policy "Tenant delete" on public.%I for delete using (public.has_org_role(organization_id, array[''owner'', ''admin'']::public.organization_role[]))', target_table);
  end loop;
end $$;

create index if not exists organization_members_user_idx on public.organization_members (user_id);
create index if not exists stories_org_status_idx on public.stories (organization_id, status);
create index if not exists stories_org_due_idx on public.stories (organization_id, due_at);
create index if not exists assets_org_idx on public.assets (organization_id);
create index if not exists print_editions_org_date_idx on public.print_editions (organization_id, edition_date);
create index if not exists style_guide_rules_org_enabled_idx on public.style_guide_rules (organization_id, enabled);
create index if not exists ai_usage_events_limit_idx on public.ai_usage_events (organization_id, user_id, feature, created_at);

insert into storage.buckets (id, name, public)
values ('publication-assets', 'publication-assets', false), ('print-proofs', 'print-proofs', false)
on conflict (id) do nothing;

drop policy if exists "Members can read organization storage" on storage.objects;
create policy "Members can read organization storage" on storage.objects
for select using (
  bucket_id in ('publication-assets', 'print-proofs')
  and public.is_org_member(public.storage_organization_id(name))
);

drop policy if exists "Members can write organization storage" on storage.objects;
create policy "Members can write organization storage" on storage.objects
for insert with check (
  bucket_id in ('publication-assets', 'print-proofs')
  and public.is_org_member(public.storage_organization_id(name))
);

drop policy if exists "Editors can update organization storage" on storage.objects;
create policy "Editors can update organization storage" on storage.objects
for update using (
  bucket_id in ('publication-assets', 'print-proofs')
  and public.has_org_role(public.storage_organization_id(name), array['owner', 'admin', 'editor', 'designer']::public.organization_role[])
) with check (
  bucket_id in ('publication-assets', 'print-proofs')
  and public.has_org_role(public.storage_organization_id(name), array['owner', 'admin', 'editor', 'designer']::public.organization_role[])
);

drop policy if exists "Admins can delete organization storage" on storage.objects;
create policy "Admins can delete organization storage" on storage.objects
for delete using (
  bucket_id in ('publication-assets', 'print-proofs')
  and public.has_org_role(public.storage_organization_id(name), array['owner', 'admin']::public.organization_role[])
);