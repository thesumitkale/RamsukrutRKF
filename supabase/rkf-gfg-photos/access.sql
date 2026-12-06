begin;
create table if not exists public.rkf_gallery_codes (
  email text primary key, digest text not null, expires timestamptz not null, attempts int not null default 0
);
create table if not exists public.rkf_gallery_limits (
  key text primary key, since timestamptz not null, hits int not null
);
create table if not exists public.rkf_gallery_sessions (
  digest text primary key, expires timestamptz not null
);
alter table public.rkf_gallery_codes enable row level security;
alter table public.rkf_gallery_limits enable row level security;
alter table public.rkf_gallery_sessions enable row level security;
revoke all on public.rkf_gallery_codes, public.rkf_gallery_limits, public.rkf_gallery_sessions from public, anon, authenticated;
grant select,insert,update,delete on public.rkf_gallery_codes, public.rkf_gallery_limits, public.rkf_gallery_sessions to service_role;
create or replace function public.rkf_gallery_limit(k text, secs int, cap int)
returns boolean language sql set search_path='' as $$
with quota as (
insert into public.rkf_gallery_limits as l values(k,now(),1)
on conflict(key) do update set hits=case when l.since < now()-make_interval(secs=>secs) then 1 else l.hits+1 end,
since=case when l.since < now()-make_interval(secs=>secs) then now() else l.since end
where l.since < now()-make_interval(secs=>secs) or l.hits<cap returning 1)
select exists(select from quota)
$$;
create or replace function public.rkf_gallery_verify(e text, d text, s text)
returns boolean language plpgsql set search_path='' as $$
declare expected text;
begin
update public.rkf_gallery_codes set attempts=attempts+1 where email=e and expires>now() and attempts<5 returning digest into expected;
if expected is null or expected<>d then return false; end if;
delete from public.rkf_gallery_codes where email=e;
insert into public.rkf_gallery_sessions values(s,now()+interval '12 hours');
return true;
end $$;
revoke all on function public.rkf_gallery_limit(text,int,int),public.rkf_gallery_verify(text,text,text) from public,anon,authenticated;
grant execute on function public.rkf_gallery_limit(text,int,int),public.rkf_gallery_verify(text,text,text) to service_role;
commit;
