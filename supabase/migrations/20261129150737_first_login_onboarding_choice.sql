alter table public.profiles add column onboarding_choice text check (onboarding_choice in ('reader','author'));
grant select(onboarding_choice),update(onboarding_choice) on public.profiles to authenticated;
create function private.lock_onboarding_choice() returns trigger language plpgsql set search_path='' as $body$
begin
  if old.onboarding_choice is not null and new.onboarding_choice is distinct from old.onboarding_choice then
    raise exception 'Account preference already saved' using errcode='42501';
  end if;
  return new;
end;
$body$;
revoke all on function private.lock_onboarding_choice() from public,anon,authenticated;
create trigger lock_onboarding_choice before update of onboarding_choice on public.profiles for each row execute function private.lock_onboarding_choice();