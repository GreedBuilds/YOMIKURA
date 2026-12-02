CREATE OR REPLACE FUNCTION private.workflow_transition(p_action text, p_id uuid, p_decision text, p_note text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_actor uuid := auth.uid();
  v_role text;
  v_result jsonb;
begin
  select role into v_role from public.profiles where id=v_actor and status='active' for share;
  if v_actor is null or v_role is null then
    raise exception 'Active account required' using errcode='42501';
  end if;
  if p_id is null or p_action is null or char_length(coalesce(p_note,''))>2000 then
    raise exception 'Invalid transition input' using errcode='22023';
  end if;
  if p_action='review_application' then
    if v_role<>'admin' then raise exception 'Admin required' using errcode='42501'; end if;
    if p_decision is null or p_decision not in ('approved','rejected') then raise exception 'Invalid decision' using errcode='22023'; end if;
    update public.author_applications a set status=p_decision,reviewed_by=v_actor,reviewed_at=now()
    where a.id=p_id and a.status='pending'
    returning pg_catalog.jsonb_build_object('id',a.id,'status',a.status,'user_id',a.user_id) into v_result;
    -- Existing application trigger performs promotion and audit atomically.
  elsif p_action='review_series' then
    if v_role<>'admin' then raise exception 'Admin required' using errcode='42501'; end if;
    if p_decision is null or p_decision not in ('published','rejected') then raise exception 'Invalid decision' using errcode='22023'; end if;
    update public.series s set status=p_decision,updated_at=now()
    where s.id=p_id and s.status='in_review'
    returning pg_catalog.jsonb_build_object('id',s.id,'status',s.status) into v_result;
    if v_result is not null then insert into public.audit_events(actor_id,event_type,metadata)
      values(v_actor,'series_reviewed',pg_catalog.jsonb_build_object('series_id',p_id,'decision',p_decision)); end if;
  elsif p_action='review_chapter' then
    if v_role<>'admin' then raise exception 'Admin required' using errcode='42501'; end if;
    if p_decision is null or p_decision not in ('approved','changes_requested','rejected') then raise exception 'Invalid decision' using errcode='22023'; end if;
    update public.chapters c set status=p_decision,submission_note=coalesce(p_note,''),updated_at=now()
    where c.id=p_id and c.status='pending_review'
    returning pg_catalog.jsonb_build_object('id',c.id,'status',c.status) into v_result;
    if v_result is not null then insert into public.audit_events(actor_id,event_type,metadata)
      values(v_actor,'chapter_reviewed',pg_catalog.jsonb_build_object('chapter_id',p_id,'decision',p_decision)); end if;
  elsif p_action='submit_series' then
    if v_role<>'author' then raise exception 'Author required' using errcode='42501'; end if;
    update public.series s set status='in_review',updated_at=now()
    where s.id=p_id and s.author_id=v_actor and s.status='draft'
    returning pg_catalog.jsonb_build_object('id',s.id,'status',s.status) into v_result;
  elsif p_action='submit_chapter' then
    if v_role<>'author' then raise exception 'Author required' using errcode='42501'; end if;
    update public.chapters c set status='pending_review',updated_at=now()
    where c.id=p_id and c.status='draft' and exists(select 1 from public.series s where s.id=c.series_id and s.author_id=v_actor and (s.format='manga' or length(trim(coalesce(c.body,'')))>0))
    returning pg_catalog.jsonb_build_object('id',c.id,'status',c.status) into v_result;
  elsif p_action='reopen_series' then
    if v_role<>'author' then raise exception 'Author required' using errcode='42501'; end if;
    update public.series s set status='draft',updated_at=now()
    where s.id=p_id and s.author_id=v_actor and s.status='rejected'
    returning pg_catalog.jsonb_build_object('id',s.id,'status',s.status) into v_result;
  elsif p_action='reopen_chapter' then
    if v_role<>'author' then raise exception 'Author required' using errcode='42501'; end if;
    update public.chapters c set status='draft',updated_at=now()
    where c.id=p_id and c.status in ('changes_requested','rejected') and exists(select 1 from public.series s where s.id=c.series_id and s.author_id=v_actor)
    returning pg_catalog.jsonb_build_object('id',c.id,'status',c.status) into v_result;
  elsif p_action='publish_chapter' then
    if v_role<>'admin' then raise exception 'Admin required' using errcode='42501'; end if;
    update public.chapters c set status='published',updated_at=now()
    where c.id=p_id and c.status='approved' and exists(select 1 from public.series s where s.id=c.series_id and s.status='published' and s.format='light_novel' and length(trim(coalesce(c.body,'')))>0)
    returning pg_catalog.jsonb_build_object('id',c.id,'status',c.status) into v_result;
    if v_result is not null then insert into public.audit_events(actor_id,event_type,metadata)
      values(v_actor,'chapter_published',pg_catalog.jsonb_build_object('chapter_id',p_id)); end if;
  else
    raise exception 'Unknown workflow action' using errcode='22023';
  end if;
  return v_result;
end;
$function$
