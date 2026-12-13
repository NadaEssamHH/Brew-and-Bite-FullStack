-- Brew & Bite order storage. Orders are written by the private backend service role.
create table if not exists public.orders (
  id text primary key,
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  fulfillment_type text not null check (fulfillment_type in ('table', 'delivery')),
  table_number text,
  customer jsonb not null default '{}'::jsonb,
  delivery_details jsonb,
  note text,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  tax numeric(12, 2) not null default 0 check (tax >= 0),
  delivery_fee numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  status text not null default 'new' check (status in ('new', 'received', 'preparing', 'completed', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint table_orders_require_number check (fulfillment_type <> 'table' or nullif(trim(table_number), '') is not null),
  constraint delivery_orders_require_address check (fulfillment_type <> 'delivery' or nullif(trim(delivery_details->>'address'), '') is not null)
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

alter table public.orders enable row level security;

-- No public or direct authenticated table policies are granted. The Express API
-- uses the server-only service role and checks the owner's Supabase Auth token.
revoke all on public.orders from anon, authenticated;
grant all on public.orders to service_role;

create or replace function public.owner_sales_summary()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'orders_recorded', count(*),
    'open_orders', count(*) filter (where status in ('new', 'received', 'preparing')),
    'paid_orders', count(*) filter (where payment_status = 'paid' and status <> 'cancelled'),
    'confirmed_revenue', coalesce(sum(total_amount) filter (where payment_status = 'paid' and status <> 'cancelled'), 0)
  )
  from public.orders;
$$;

revoke all on function public.owner_sales_summary() from public, anon, authenticated;
grant execute on function public.owner_sales_summary() to service_role;
