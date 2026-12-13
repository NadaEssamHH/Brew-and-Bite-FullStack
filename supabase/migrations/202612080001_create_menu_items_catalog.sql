-- Persistent menu catalog. The Express backend accesses this table with its
-- service role and validates owner Supabase sessions before writes.
create table if not exists public.menu_items_catalog (
  id text primary key,
  item jsonb not null check (jsonb_typeof(item) = 'object'),
  is_deleted boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_catalog_visible_idx
  on public.menu_items_catalog (id) where is_deleted = false;

alter table public.menu_items_catalog enable row level security;
revoke all on public.menu_items_catalog from anon, authenticated;
grant all on public.menu_items_catalog to service_role;
