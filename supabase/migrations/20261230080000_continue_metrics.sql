alter table public.click_events add column if not exists continued_at timestamptz, add column if not exists continue_tracked boolean;
create or replace function public.sharkvault_funnel(owner_uuid uuid, start_at timestamptz, end_at timestamptz)
returns table(visitors bigint, tracked bigint, converted bigint, presses bigint)
language sql stable security invoker set search_path = '' as $$
 select count(distinct e.visitor_id), count(distinct e.visitor_id) filter(where e.continue_tracked),
 count(distinct e.visitor_id) filter(where e.continue_tracked and e.continued_at is not null),
 count(*) filter(where e.continue_tracked and e.continued_at is not null)
 from public.click_events e join public.links l on e.link_id=l.id
 where l.user_id=owner_uuid and e.created_at>=start_at and e.created_at<end_at;
$$;
revoke execute on function public.sharkvault_funnel(uuid,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.sharkvault_funnel(uuid,timestamptz,timestamptz) to service_role;
notify pgrst, 'reload schema';
