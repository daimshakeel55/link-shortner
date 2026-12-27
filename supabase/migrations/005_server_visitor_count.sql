begin;
create or replace function public.get_unique_visitor_count(
  link_uuids uuid[], since_ts timestamptz default null
) returns bigint language sql stable security invoker
set search_path = '' as $$
  select count(distinct visitor_id)
  from public.click_events
  where link_id = any(link_uuids)
    and (since_ts is null or created_at >= since_ts);
$$;
revoke execute on function public.get_unique_visitor_count(uuid[], timestamptz) from public, anon, authenticated;
grant execute on function public.get_unique_visitor_count(uuid[], timestamptz) to service_role;
commit;
