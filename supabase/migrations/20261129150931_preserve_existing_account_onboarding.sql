update public.profiles p
set onboarding_choice = case when p.role='author' or exists(select 1 from public.author_applications a where a.user_id=p.id and a.status='pending') then 'author' else 'reader' end
where p.onboarding_choice is null and p.role in ('reader','author') and p.created_at < timestamptz '2026-11-29 15:07:37+00';