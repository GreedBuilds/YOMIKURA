-- Trusted server transitions are checked in the database, not just React.
begin;

create function private.apply_author_application_review()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.status is not distinct from old.status then return new; end if;
  if old.status <> 'pending' or new.status not in ('approved','rejected') then
    raise exception 'Invalid author application status transition';
  end if;
  if new.user_id <> old.user_id then
    raise exception 'Cannot reassign application';
  end if;
  if new.reviewed_by is null or new.reviewed_at is null then
    raise exception 'Review actor and date required';
  end if;
  if not exists(select 1 from public.profiles
      where id=new.reviewed_by and role='admin' and status='active') then
    raise exception 'Active administrator required';
  end if;
  if new.status='approved' then
    update public.profiles set role='author'
    where id=new.user_id and role='reader' and status='active';
    if not found then
      raise exception 'Applicant must be an active Reader';
    end if;
  end if;
  insert into public.audit_events(actor_id,target_user_id,event_type,metadata)
  values(new.reviewed_by,new.user_id,'author_application_reviewed',
    pg_catalog.jsonb_build_object('application_id',new.id,'decision',new.status));
  return new;
end;
$$;
revoke all on function private.apply_author_application_review() from public,anon,authenticated;
create trigger author_application_review_effect
after update of status on public.author_applications
for each row execute function private.apply_author_application_review();

create function private.validate_series_transition()
returns trigger language plpgsql set search_path=''
as $$
begin
  if new.status is not distinct from old.status then return new; end if;
  if not (
    (old.status='draft' and new.status='in_review') or
    (old.status='in_review' and new.status in ('published','rejected')) or
    (old.status='rejected' and new.status='draft') or
    (old.status='published' and new.status='archived')
  ) then raise exception 'Invalid series status transition'; end if;
  if new.status='published' then
    new.published_at=coalesce(new.published_at,now());
  end if;
  new.updated_at=now();
  return new;
end;
$$;
revoke all on function private.validate_series_transition() from public,anon,authenticated;
create trigger series_status_transition before update of status on public.series
for each row execute function private.validate_series_transition();

create function private.validate_chapter_transition()
returns trigger language plpgsql set search_path=''
as $$
begin
  if new.status is not distinct from old.status then return new; end if;
  if not (
    (old.status='draft' and new.status='pending_review') or
    (old.status='pending_review' and new.status in ('approved','changes_requested','rejected')) or
    (old.status in ('changes_requested','rejected') and new.status='draft') or
    (old.status='approved' and new.status in ('scheduled','published')) or
    (old.status='scheduled' and new.status='published')
  ) then raise exception 'Invalid chapter status transition'; end if;
  if new.status in ('scheduled','published') and not exists (
    select 1 from public.series where id=new.series_id and status='published'
  ) then raise exception 'Series must be published first'; end if;
  if new.status='published' then
    new.published_at=coalesce(new.published_at,now());
  end if;
  new.updated_at=now();
  return new;
end;
$$;
revoke all on function private.validate_chapter_transition() from public,anon,authenticated;
create trigger chapters_status_transition before update of status on public.chapters
for each row execute function private.validate_chapter_transition();

commit;
