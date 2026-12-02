-- Yomikura canonical content and engagement model.
-- Status transitions to published/approved are performed by trusted services only.
begin;

create table public.series (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id),
  title text not null check(char_length(trim(title)) between 1 and 180),
  slug text not null unique check(slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  synopsis text not null default '' check(char_length(synopsis)<=12000),
  format text not null check(format in ('manga','light_novel')),
  genres text[] not null default '{}',
  cover_url text,
  language text not null default 'en',
  status text not null default 'draft' check(status in ('draft','in_review','published','rejected','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index series_author_status_idx on public.series(author_id,status);
create index series_published_idx on public.series(published_at desc) where status='published';

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.series(id) on delete cascade,
  chapter_number numeric(9,2) not null check(chapter_number>0),
  title text not null check(char_length(trim(title)) between 1 and 180),
  body text not null default '',
  status text not null default 'draft' check(status in ('draft','pending_review','changes_requested','approved','scheduled','published','rejected')),
  submission_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(series_id,chapter_number)
);
create index chapters_series_status_idx on public.chapters(series_id,status,chapter_number);

create table public.chapter_pages (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  page_number integer not null check(page_number>0),
  storage_path text not null check(char_length(storage_path) between 3 and 500),
  width integer check(width between 1 and 20000),
  height integer check(height between 1 and 20000),
  unique(chapter_id,page_number)
);

create table public.user_library (
  user_id uuid not null references public.profiles(id) on delete cascade,
  series_id uuid not null references public.series(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key(user_id,series_id)
);
create index user_library_added on public.user_library(user_id,added_at desc);

create table public.reading_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  page_number integer not null default 1 check(page_number>=1),
  progress_percent integer not null default 0 check(progress_percent between 0 and 100),
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(user_id,chapter_id)
);
create index reading_progress_recent on public.reading_progress(user_id,updated_at desc);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  series_id uuid not null references public.series(id) on delete cascade,
  stars smallint not null check(stars between 1 and 5),
  body text check(body is null or char_length(body)<=4000),
  visibility text not null default 'published' check(visibility in ('published','hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id,series_id)
);
create index ratings_series_idx on public.ratings(series_id,created_at desc);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete set null,
  body text not null check(char_length(trim(body)) between 1 and 2000),
  visibility text not null default 'published' check(visibility in ('published','hidden','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index comments_chapter_idx on public.comments(chapter_id,created_at desc);
create index comments_user_idx on public.comments(user_id,created_at desc);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete set null,
  rating_id uuid references public.ratings(id) on delete set null,
  series_id uuid references public.series(id) on delete set null,
  reason text not null check(char_length(trim(reason)) between 5 and 1500),
  status text not null default 'pending' check(status in ('pending','reviewed','dismissed','escalated')),
  reviewer_id uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint report_single_target check(
    (case when comment_id is null then 0 else 1 end) +
    (case when rating_id is null then 0 else 1 end) +
    (case when series_id is null then 0 else 1 end)=1
  )
);
create index reports_pending_idx on public.reports(created_at desc) where status='pending';

create table public.scheduled_publications (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null unique references public.chapters(id) on delete cascade,
  publish_at timestamptz not null,
  status text not null default 'scheduled' check(status in ('scheduled','paused','completed','failed','cancelled')),
  attempts integer not null default 0 check(attempts between 0 and 50),
  error_message text,
  published_at timestamptz,
  created_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
create index scheduled_publications_due on public.scheduled_publications(publish_at)
where status='scheduled';

create table public.homepage_features (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null unique references public.series(id) on delete cascade,
  display_order integer not null check(display_order between 0 and 1000),
  title_override text,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index homepage_features_order on public.homepage_features(active,display_order);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check(category in ('chapter','review','moderation','account','system')),
  title text not null check(char_length(title) between 1 and 180),
  body text not null default '' check(char_length(body)<=1000),
  reference_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_unread on public.notifications(recipient_id,created_at desc) where read_at is null;

create table public.moderation_actions (
  id bigint generated always as identity primary key,
  actor_id uuid not null references public.profiles(id),
  report_id uuid references public.reports(id),
  target_user_id uuid references public.profiles(id),
  action text not null check(action in ('warn','restrict','suspend','unsuspend','hide','restore','dismiss','escalate')),
  reason text not null check(char_length(trim(reason)) between 5 and 1500),
  created_at timestamptz not null default now()
);

create function private.is_active_user()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.profiles
    where id=(select auth.uid()) and status='active');
$$;
revoke all on function private.is_active_user() from public,anon;
grant execute on function private.is_active_user() to authenticated;

-- All public data objects are RLS-protected, even for anonymous visitors.
alter table public.series enable row level security;
alter table public.chapters enable row level security;
alter table public.chapter_pages enable row level security;
alter table public.user_library enable row level security;
alter table public.reading_progress enable row level security;
alter table public.ratings enable row level security;
alter table public.comments enable row level security;
alter table public.reports enable row level security;
alter table public.scheduled_publications enable row level security;
alter table public.homepage_features enable row level security;
alter table public.notifications enable row level security;
alter table public.moderation_actions enable row level security;

revoke all on public.series,public.chapters,public.chapter_pages,
 public.user_library,public.reading_progress,public.ratings,public.comments,
 public.reports,public.scheduled_publications,public.homepage_features,
 public.notifications,public.moderation_actions from anon,authenticated;

-- Read-only guest catalog and home page.
grant select on public.series,public.chapters,public.chapter_pages,
 public.ratings,public.comments,public.homepage_features to anon;
grant select on public.series,public.chapters,public.chapter_pages,
 public.ratings,public.comments,public.homepage_features to authenticated;

create policy series_guest_can_read_published on public.series
for select to anon using(status='published');
create policy series_authenticated_read on public.series
for select to authenticated using(
  status='published' or (
    (select auth.uid())=author_id and exists(
      select 1 from public.profiles
      where id=(select auth.uid()) and status='active'
    )
  ) or (select private.is_admin())
);
create policy chapters_guest_can_read_published on public.chapters
for select to anon using (
  status='published' and exists(
    select 1 from public.series where id=series_id and status='published'
  )
);
create policy chapters_authenticated_read on public.chapters
for select to authenticated using (
  (status='published' and exists(
    select 1 from public.series
    where id=series_id and status='published'
  )) or exists(
    select 1 from public.series where id=series_id and author_id=(select auth.uid())
  ) or (select private.is_admin())
);
create policy pages_guest_can_read_published on public.chapter_pages
for select to anon using (
  exists (select 1 from public.chapters
    where id=chapter_id and status='published')
);
create policy pages_authenticated_read on public.chapter_pages
for select to authenticated using (
  exists (select 1 from public.chapters
    where id=chapter_id and status='published')
  or exists (select 1 from public.chapters c join public.series s on s.id=c.series_id
    where c.id=chapter_id and s.author_id=(select auth.uid()))
  or (select private.is_admin())
);

-- Authorized Authors may create drafts but cannot publish by updating status.
grant insert (author_id,title,slug,synopsis,format,genres,cover_url,language) on public.series to authenticated;
grant update (title,synopsis,genres,cover_url,updated_at) on public.series to authenticated;
create policy author_create_draft_series on public.series for insert to authenticated
with check(
  author_id=(select auth.uid()) and status='draft' and
  exists(select 1 from public.profiles where id=(select auth.uid()) and role='author' and status='active')
);
create policy author_edit_own_draft_series on public.series for update to authenticated
using(author_id=(select auth.uid()) and status='draft' and (select private.is_active_user()))
with check(author_id=(select auth.uid()) and status='draft' and (select private.is_active_user()));

grant insert (series_id,chapter_number,title,body) on public.chapters to authenticated;
grant update (title,body,updated_at) on public.chapters to authenticated;
create policy author_create_draft_chapter on public.chapters for insert to authenticated
with check(status='draft' and (select private.is_active_user()) and exists(select 1 from public.series s
  join public.profiles p on p.id=s.author_id
  where s.id=series_id and s.author_id=(select auth.uid())
  and p.role='author' and p.status='active'));
create policy author_edit_draft_chapter on public.chapters for update to authenticated
using(status='draft' and (select private.is_active_user()) and exists(select 1 from public.series
 where id=series_id and author_id=(select auth.uid())))
with check(status='draft' and (select private.is_active_user()) and exists(select 1 from public.series
 where id=series_id and author_id=(select auth.uid())));

-- Page paths refer to private storage objects; storage policies are a separate migration.
grant insert (chapter_id,page_number,storage_path,width,height) on public.chapter_pages to authenticated;
grant delete on public.chapter_pages to authenticated;
create policy author_add_draft_pages on public.chapter_pages for insert to authenticated
with check((select private.is_active_user()) and exists(select 1 from public.chapters c join public.series s on s.id=c.series_id
where c.id=chapter_id and c.status='draft' and s.author_id=(select auth.uid())));
create policy author_remove_draft_pages on public.chapter_pages for delete to authenticated
using((select private.is_active_user()) and exists(select 1 from public.chapters c join public.series s on s.id=c.series_id
where c.id=chapter_id and c.status='draft' and s.author_id=(select auth.uid())));

-- Reader shelf and progress are strictly owner-scoped.
grant select,insert,delete on public.user_library to authenticated;
create policy library_owner_select on public.user_library for select to authenticated
using(user_id=(select auth.uid()));
create policy library_owner_insert on public.user_library for insert to authenticated
with check(user_id=(select auth.uid()) and (select private.is_active_user()) and exists(
select 1 from public.series where id=series_id and status='published'));
create policy library_owner_delete on public.user_library for delete to authenticated
using(user_id=(select auth.uid()) and (select private.is_active_user()));

grant select,insert on public.reading_progress to authenticated;
grant update (page_number,progress_percent,updated_at) on public.reading_progress to authenticated;
create policy progress_owner_select on public.reading_progress for select to authenticated
using(user_id=(select auth.uid()));
create policy progress_owner_insert on public.reading_progress for insert to authenticated
with check(user_id=(select auth.uid()) and (select private.is_active_user()) and exists(
select 1 from public.chapters where id=chapter_id and status='published'));
create policy progress_owner_update on public.reading_progress for update to authenticated
using(user_id=(select auth.uid()) and (select private.is_active_user()))
with check(user_id=(select auth.uid()) and (select private.is_active_user()));

-- Public ratings and comments: only published entries; user owns writes.
grant insert (user_id,series_id,stars,body) on public.ratings to authenticated;
grant update (stars,body,updated_at) on public.ratings to authenticated;
grant delete on public.ratings to authenticated;
create policy ratings_guest_read_visible on public.ratings for select to anon
using(visibility='published' and exists(select 1 from public.series where id=series_id and status='published'));
create policy ratings_authenticated_read on public.ratings for select to authenticated
using((visibility='published' and exists(select 1 from public.series where id=series_id and status='published')) or user_id=(select auth.uid()) or (select private.is_admin()));
create policy ratings_create on public.ratings for insert to authenticated
with check(user_id=(select auth.uid()) and (select private.is_active_user()) and visibility='published' and exists(
select 1 from public.series where id=series_id and status='published'));
create policy ratings_edit_own_visible on public.ratings for update to authenticated
using(user_id=(select auth.uid()) and (select private.is_active_user()) and visibility='published')
with check(user_id=(select auth.uid()) and (select private.is_active_user()) and visibility='published');
create policy ratings_delete_own on public.ratings for delete to authenticated
using(user_id=(select auth.uid()) and (select private.is_active_user()));

grant insert (user_id,chapter_id,parent_id,body) on public.comments to authenticated;
grant update (body,updated_at) on public.comments to authenticated;
grant delete on public.comments to authenticated;
create policy comments_guest_read_visible on public.comments for select to anon
using(visibility='published' and exists(select 1 from public.chapters where id=chapter_id and status='published'));
create policy comments_authenticated_read on public.comments for select to authenticated
using((visibility='published' and exists(select 1 from public.chapters where id=chapter_id and status='published')) or user_id=(select auth.uid()) or (select private.is_admin()));
create policy comments_create on public.comments for insert to authenticated
with check(user_id=(select auth.uid()) and (select private.is_active_user()) and visibility='published' and exists(
select 1 from public.chapters where id=chapter_id and status='published'));
create policy comments_edit_own on public.comments for update to authenticated
using(user_id=(select auth.uid()) and (select private.is_active_user()) and visibility='published')
with check(user_id=(select auth.uid()) and (select private.is_active_user()) and visibility='published');
create policy comments_delete_own on public.comments for delete to authenticated
using(user_id=(select auth.uid()) and (select private.is_active_user()));

-- Reporting to the Admin moderation queue.
grant select on public.reports to authenticated;
grant insert (reporter_id,comment_id,rating_id,series_id,reason) on public.reports to authenticated;
create policy reports_own_or_admin_read on public.reports for select to authenticated
using(reporter_id=(select auth.uid()) or (select private.is_admin()));
create policy reports_submit on public.reports for insert to authenticated
with check(reporter_id=(select auth.uid()) and (select private.is_active_user()) and status='pending' and reviewed_at is null and reviewer_id is null);

create policy schedules_author_or_admin_read on public.scheduled_publications
for select to authenticated using(
  (select private.is_admin()) or
  exists (select 1 from public.chapters c join public.series s on s.id=c.series_id
    where c.id=chapter_id and s.author_id=(select auth.uid()))
);
grant select on public.scheduled_publications to authenticated;
create policy homepage_published_read on public.homepage_features
for select to anon,authenticated using(active and exists(
 select 1 from public.series where id=series_id and status='published'
));
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
create policy notifications_only_owner_read on public.notifications
for select to authenticated using(recipient_id=(select auth.uid()));
create policy notifications_only_owner_mark_read on public.notifications
for update to authenticated using(recipient_id=(select auth.uid()) and (select private.is_active_user()))
with check(recipient_id=(select auth.uid()) and (select private.is_active_user()));

-- Admin review/actions are server-side only; RLS keeps audit trails private.
grant select on public.moderation_actions to authenticated;
create policy moderation_actions_admin_read on public.moderation_actions
for select to authenticated using((select private.is_admin()));

commit;
