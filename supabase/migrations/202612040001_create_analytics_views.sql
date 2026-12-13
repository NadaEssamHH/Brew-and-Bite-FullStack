-- Power BI-ready order aggregates. These views intentionally exclude order IDs,
-- customer fields, delivery details, notes, and item customizations.
create or replace view public.analytics_daily_orders as
select
  (o.created_at at time zone 'UTC')::date as order_date,
  o.fulfillment_type,
  count(*)::bigint as order_count,
  count(*) filter (where o.payment_status = 'paid' and o.status <> 'cancelled')::bigint as paid_order_count,
  coalesce(sum(o.total_amount) filter (where o.payment_status = 'paid' and o.status <> 'cancelled'), 0)::numeric(12, 2) as paid_revenue
from public.orders o
group by (o.created_at at time zone 'UTC')::date, o.fulfillment_type;

create or replace view public.analytics_daily_items as
select
  (o.created_at at time zone 'UTC')::date as order_date,
  coalesce(nullif(item.value->>'name', ''), 'Unknown item') as item_name,
  sum(coalesce((item.value->>'quantity')::integer, 0))::bigint as quantity_sold,
  sum(coalesce((item.value->>'totalPrice')::numeric, 0))::numeric(12, 2) as item_revenue
from public.orders o
cross join lateral jsonb_array_elements(o.items) as item(value)
where o.status <> 'cancelled'
group by (o.created_at at time zone 'UTC')::date, coalesce(nullif(item.value->>'name', ''), 'Unknown item');

revoke all on public.analytics_daily_orders from public, anon, authenticated;
revoke all on public.analytics_daily_items from public, anon, authenticated;
grant select on public.analytics_daily_orders, public.analytics_daily_items to service_role;
