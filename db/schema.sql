-- Viaggi.app: owner-only accounts and private-by-default travel journals.
create table public.traveler_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=60),
 newsletter boolean not null default false,
 newsletter_consent_at timestamptz,
 consent_version text not null default '2026-12-06',
 updated_at timestamptz not null default now()
);
alter table public.traveler_profiles enable row level security;
create policy profile_owner_select on public.traveler_profiles for select to authenticated using ((select auth.uid())=user_id);
create policy profile_owner_insert on public.traveler_profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy profile_owner_update on public.traveler_profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
grant select,insert,update on public.traveler_profiles to authenticated;

create table public.travel_posts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 author_name text not null default 'Viaggiatore' check (char_length(author_name) between 1 and 60),
 title text not null check (char_length(title) between 1 and 120),
 destination text not null default '' check (char_length(destination)<=100),
 body text not null default '' check (char_length(body)<=10000),
 visibility text not null default 'private' check (visibility in ('private','public')),
 media_path text check (media_path is null or media_path like user_id::text || '/' || id::text || '/%'),
 media_type text check (media_type is null or media_type in ('image','video')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index posts_feed on public.travel_posts(created_at desc) where visibility='public';
create index posts_owner on public.travel_posts(user_id,created_at desc);
alter table public.travel_posts enable row level security;
create policy posts_read on public.travel_posts for select to anon,authenticated using (visibility='public' or (select auth.uid())=user_id);
create policy posts_insert on public.travel_posts for insert to authenticated with check ((select auth.uid())=user_id);
create policy posts_update on public.travel_posts for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy posts_delete on public.travel_posts for delete to authenticated using ((select auth.uid())=user_id);
grant select on public.travel_posts to anon;
grant select,insert,update,delete on public.travel_posts to authenticated;

create table public.travel_bookmarks (
 user_id uuid not null references auth.users(id) on delete cascade,
 post_id uuid not null references public.travel_posts(id) on delete cascade,
 created_at timestamptz not null default now(),primary key(user_id,post_id)
);
alter table public.travel_bookmarks enable row level security;
create policy bookmarks_owner on public.travel_bookmarks for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
grant select,insert,delete on public.travel_bookmarks to authenticated;

create table public.travel_reports (
 user_id uuid not null references auth.users(id) on delete cascade,
 post_id uuid not null references public.travel_posts(id) on delete cascade,
 reason text not null check (char_length(reason) between 3 and 500),
 created_at timestamptz not null default now(),primary key(user_id,post_id)
);
alter table public.travel_reports enable row level security;
create policy reports_insert on public.travel_reports for insert to authenticated with check ((select auth.uid())=user_id);
create policy reports_select on public.travel_reports for select to authenticated using ((select auth.uid())=user_id);
grant select,insert on public.travel_reports to authenticated;

create table public.travel_push_subscriptions (
 user_id uuid not null references auth.users(id) on delete cascade,
 endpoint text not null check (char_length(endpoint)<2000),
 subscription jsonb not null,
 consent_at timestamptz not null default now(),
 primary key(user_id,endpoint)
);
alter table public.travel_push_subscriptions enable row level security;
create policy subscriptions_owner on public.travel_push_subscriptions for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
grant select,insert,update,delete on public.travel_push_subscriptions to authenticated;

create table public.travel_cloud_trips (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 1 and 120),
 itinerary text not null check (char_length(itinerary)<=40000),
 created_at timestamptz not null default now()
);
alter table public.travel_cloud_trips enable row level security;
create policy cloud_trips_owner on public.travel_cloud_trips for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
grant select,insert,delete on public.travel_cloud_trips to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('travel-diaries','travel-diaries',false,52428800,ARRAY['image/jpeg','image/png','image/webp','video/mp4','video/webm']);
create policy media_owner_insert on storage.objects for insert to authenticated with check (bucket_id='travel-diaries' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy media_owner_delete on storage.objects for delete to authenticated using (bucket_id='travel-diaries' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy media_read on storage.objects for select to anon,authenticated using (bucket_id='travel-diaries' and ((storage.foldername(name))[1]=(select auth.uid())::text or exists (select 1 from public.travel_posts p where p.media_path=name and p.visibility='public')));
