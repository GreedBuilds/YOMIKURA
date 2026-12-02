begin;
create function private.admin_dashboard_snapshot()
returns jsonb language plpgsql stable security definer set search_path='' as $dashboard$
declare
  v_today date := (now() at time zone 'Asia/Manila')::date;
  v_result jsonb;
begin
  if auth.uid() is null or not private.is_admin() then raise exception 'Admin required' using errcode='42501'; end if;
  select pg_catalog.jsonb_build_object(
    'metrics',pg_catalog.jsonb_build_object(
      'readers',(select count(*) from public.profiles where role='reader'),
      'authors',(select count(*) from public.profiles where role='author'),
      'publishedSeries',(select count(*) from public.series where status='published'),
      'publishedChapters',(select count(*) from public.chapters c join public.series s on s.id=c.series_id where c.status='published' and s.status='published'),
      'pendingAuthorApplications',(select count(*) from public.author_applications where status='pending'),
      'pendingChapters',(select count(*) from public.chapters where status='pending_review'),
      'pendingStories',(select count(*) from public.series where status='in_review'),
      'pendingReports',(select count(*) from public.reports where status='pending'),
      'scheduledReleases',(select count(*) from public.scheduled_publications where status='scheduled')
    ),
    'activity',coalesce((select jsonb_agg(pg_catalog.jsonb_build_object('date',d.day,'count',coalesce(a.n,0)) order by d.day)
      from (select v_today-i as day from pg_catalog.generate_series(0,29) i) d
      left join (select (updated_at at time zone 'Asia/Manila')::date as day,count(*) n from public.reading_progress
        where updated_at >= ((v_today-29)::timestamp at time zone 'Asia/Manila') group by 1) a using(day)),'[]'::jsonb),
    'submissions',coalesce((select jsonb_agg(to_jsonb(q) order by q."updatedAt" desc) from (
      select c.id,s.title as title,c.title as chapter,coalesce(p.display_name,'Author') as creator,c.updated_at as "updatedAt"
      from public.chapters c join public.series s on s.id=c.series_id join public.profiles p on p.id=s.author_id
      where c.status='pending_review' order by c.updated_at desc limit 3) q),'[]'::jsonb),
    'releases',coalesce((select jsonb_agg(to_jsonb(q) order by q."publishAt") from (
      select sp.id,s.title,c.title as chapter,sp.publish_at as "publishAt"
      from public.scheduled_publications sp join public.chapters c on c.id=sp.chapter_id join public.series s on s.id=c.series_id
      where sp.status='scheduled' order by sp.publish_at limit 4) q),'[]'::jsonb),
    'popular',coalesce((select jsonb_agg(to_jsonb(q) order by q."ratingCount" desc,q.rating desc,q.id) from (
      select s.id,s.title,s.format,round(avg(r.stars),1) as rating,count(r.id) as "ratingCount"
      from public.series s join public.ratings r on r.series_id=s.id and r.visibility='published'
      where s.status='published' group by s.id,s.title,s.format order by count(r.id) desc,avg(r.stars) desc,s.id limit 4) q),'[]'::jsonb),
    'audit',coalesce((select jsonb_agg(to_jsonb(q) order by q."createdAt" desc) from (
      select id,event_type as kind,created_at as "createdAt" from public.audit_events order by created_at desc,id desc limit 4) q),'[]'::jsonb),
    'checkedAt',now()
  ) into v_result;
  return v_result;
end;
$dashboard$;
revoke all on function private.admin_dashboard_snapshot() from public,anon,authenticated;
grant execute on function private.admin_dashboard_snapshot() to authenticated;
create function public.admin_dashboard_snapshot()
returns jsonb language sql stable security invoker set search_path='' as $dashboard$
  select private.admin_dashboard_snapshot();
$dashboard$;
revoke all on function public.admin_dashboard_snapshot() from public,anon,authenticated;
grant execute on function public.admin_dashboard_snapshot() to authenticated;
commit;
