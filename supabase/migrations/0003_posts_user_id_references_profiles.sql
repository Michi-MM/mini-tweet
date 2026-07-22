-- PostgREST can only embed related tables (e.g. posts.select("...profiles(username)"))
-- when there's a direct foreign key between them. posts.user_id and profiles.id both
-- referenced auth.users.id separately, so there was no direct posts -> profiles link.
alter table public.posts drop constraint posts_user_id_fkey;
alter table public.posts
  add constraint posts_user_id_fkey
  foreign key (user_id) references public.profiles(id) on delete cascade;

notify pgrst, 'reload schema';
