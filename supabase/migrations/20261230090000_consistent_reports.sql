begin;
create or replace function public.sharkvault_breakdown(owner_uuid uuid, start_at timestamptz, end_at timestamptz)
returns table(country_code text,device_group text,browser_group text,views bigint)
language sql stable security invoker set search_path = '' as $$
select case when upper(trim(e.country)) ~ '^[A-Z]{2}$' and upper(trim(e.country)) not in ('XX','ZZ') then upper(trim(e.country)) else '' end,
case lower(e.device) when 'desktop' then 'Desktop' when 'mobile' then 'Mobile' when 'tablet' then 'Tablet' else 'Other' end,
case when e.browser ilike 'Chrome%' then 'Chrome' when e.browser ilike '%Safari%' then 'Safari' when e.browser ilike 'Firefox%' then 'Firefox' when e.browser ilike 'Edge%' then 'Edge' when e.browser ilike 'Opera%' then 'Opera' when e.browser ilike 'Samsung Internet%' then 'Samsung Internet' else 'Other' end,count(*)
from public.click_events e join public.links l on l.id=e.link_id
where l.user_id=owner_uuid and e.created_at>=start_at and e.created_at<end_at group by 1,2,3;
$$;
revoke execute on function public.sharkvault_breakdown(uuid,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.sharkvault_breakdown(uuid,timestamptz,timestamptz) to service_role;
create or replace function public.sharkvault_record_view(event_data jsonb) returns void language plpgsql security invoker set search_path='' as $$
begin
 insert into public.click_events(id,link_id,visitor_id,ip_hash,country,city,device,browser,os,referrer,continue_tracked)
 values((event_data->>'id')::uuid,(event_data->>'link_id')::uuid,event_data->>'visitor_id',event_data->>'ip_hash',event_data->>'country',event_data->>'city',event_data->>'device',event_data->>'browser',event_data->>'os',event_data->>'referrer',true);
 update public.links set click_count=click_count+1 where id=(event_data->>'link_id')::uuid;
end; $$;
revoke execute on function public.sharkvault_record_view(jsonb) from public,anon,authenticated;
grant execute on function public.sharkvault_record_view(jsonb) to service_role;
notify pgrst,'reload schema';
commit;
