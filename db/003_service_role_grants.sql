-- Phase 11A: Allow server-only Supabase service_role to read/write tables via HTTPS REST.
-- anon and public remain completely blocked by RLS + revoked privileges.
begin;

grant select, insert, update, delete on public.content to service_role;
grant select, insert, update, delete on public.submissions to service_role;
grant select, insert, update, delete on public.assignments to service_role;
grant select, insert, update, delete on public.rate_limits to service_role;
grant select, insert, update, delete on public.inquiry_status_history to service_role;

commit;
