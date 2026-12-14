-- Assigns a pseudonymous browser-scoped ID to guest orders. This is not an
-- account credential and must never be used to authorize access to an order.
alter table public.orders
  add column if not exists guest_customer_id uuid;

create index if not exists orders_guest_customer_id_created_at_idx
  on public.orders (guest_customer_id, created_at desc)
  where guest_customer_id is not null;
