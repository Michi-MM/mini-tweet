-- handle_new_user is only meant to run as an auth.users trigger, not to be
-- callable directly via the REST API (Supabase's security advisor flags
-- SECURITY DEFINER functions that are publicly executable).
revoke execute on function public.handle_new_user() from public, anon, authenticated;
