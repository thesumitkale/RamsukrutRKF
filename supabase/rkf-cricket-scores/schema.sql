begin;
create table if not exists public.rkf_gfg_cricket_scorebook (
  id text primary key check(id='dec12-2026'), revision integer not null default 0,
  book jsonb not null, write_id uuid, updated_at timestamptz not null default now()
);
alter table public.rkf_gfg_cricket_scorebook enable row level security;
revoke all on public.rkf_gfg_cricket_scorebook from public,anon,authenticated;
grant select,update on public.rkf_gfg_cricket_scorebook to service_role;
insert into public.rkf_gfg_cricket_scorebook(id,book)
values ('dec12-2026','{"version":1,"matches":[null,null,null,null,null,null,null,null,null],"playoffs":{}}')
on conflict(id) do nothing;
commit;
