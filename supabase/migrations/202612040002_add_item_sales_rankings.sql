-- Period-aware item rankings for the owner dashboard. Only aggregate item
-- names and sales values are returned; order/customer fields are never exposed.
create or replace function public.owner_analytics_item_rankings(report_days integer)
returns table(item_name text, quantity_sold bigint, item_revenue numeric)
language plpgsql
security definer
set search_path = public
as $$
begin
  if report_days not in (7, 30, 90) then
    raise exception 'Choose a 7, 30, or 90 day period.' using errcode = '22023';
  end if;

  return query
  select
    coalesce(nullif(item.value->>'name', ''), 'Unknown item') as item_name,
    sum(coalesce((item.value->>'quantity')::integer, 0))::bigint as quantity_sold,
    sum(coalesce((item.value->>'totalPrice')::numeric, 0)) as item_revenue
  from public.orders o
  cross join lateral jsonb_array_elements(o.items) as item(value)
  where o.status <> 'cancelled'
    and o.created_at >= (
      (date_trunc('day', now() at time zone 'UTC') - make_interval(days => report_days - 1))
      at time zone 'UTC'
    )
    and o.created_at < (
      (date_trunc('day', now() at time zone 'UTC') + interval '1 day') at time zone 'UTC'
    )
  group by coalesce(nullif(item.value->>'name', ''), 'Unknown item')
  order by 2 desc, 1 asc;
end;
$$;

revoke all on function public.owner_analytics_item_rankings(integer) from public, anon, authenticated;
grant execute on function public.owner_analytics_item_rankings(integer) to service_role;
