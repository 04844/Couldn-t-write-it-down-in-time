-- Run this once in Supabase > SQL Editor

create table if not exists a4_data (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  topic text default '',
  image text default '',
  link  text default ''
);

create table if not exists a4_records (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  "time" text default '',
  dur numeric default 0,
  audio text default ''
);

create table if not exists a4_transcripts (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  "text" text default '',
  "time" text default ''
);

-- Row level security: these policies let anyone who has your anon key
-- read and write. Fine for a personal project; tighten them (or add
-- Supabase Auth) before sharing the site publicly.
alter table a4_data enable row level security;
alter table a4_records enable row level security;
alter table a4_transcripts enable row level security;

create policy "a4 open data"        on a4_data        for all using (true) with check (true);
create policy "a4 open records"     on a4_records     for all using (true) with check (true);
create policy "a4 open transcripts" on a4_transcripts for all using (true) with check (true);

-- File storage for recordings and images
insert into storage.buckets (id, name, public) values ('a4-files', 'a4-files', true)
on conflict (id) do nothing;

create policy "a4 files read"   on storage.objects for select using (bucket_id = 'a4-files');
create policy "a4 files insert" on storage.objects for insert with check (bucket_id = 'a4-files');
create policy "a4 files delete" on storage.objects for delete using (bucket_id = 'a4-files');
