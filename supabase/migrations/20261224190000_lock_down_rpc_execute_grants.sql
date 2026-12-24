-- Security hardening: restrict EXECUTE on HackForge RPC functions to service_role only.
-- Preserves SECURITY INVOKER and existing function bodies.

begin;

revoke execute on function public.register_student_account(
  uuid, text, text, text, text, text, text, text[]
) from public, anon, authenticated;

revoke execute on function public.register_club_account(
  uuid, text, text, text, text, text, text
) from public, anon, authenticated;

revoke execute on function public.review_student_request(
  uuid, uuid, request_status
) from public, anon, authenticated;

revoke execute on function public.review_club_request(
  uuid, uuid, request_status
) from public, anon, authenticated;

revoke execute on function public.review_event_request(
  uuid, uuid, request_status
) from public, anon, authenticated;

revoke execute on function public.submit_event_request(
  uuid, text, text, text, date, date, event_format, text, date, text, smallint, smallint, text, text, text, integer
) from public, anon, authenticated;

grant execute on function public.register_student_account(
  uuid, text, text, text, text, text, text, text[]
) to service_role;

grant execute on function public.register_club_account(
  uuid, text, text, text, text, text, text
) to service_role;

grant execute on function public.review_student_request(
  uuid, uuid, request_status
) to service_role;

grant execute on function public.review_club_request(
  uuid, uuid, request_status
) to service_role;

grant execute on function public.review_event_request(
  uuid, uuid, request_status
) to service_role;

grant execute on function public.submit_event_request(
  uuid, text, text, text, date, date, event_format, text, date, text, smallint, smallint, text, text, text, integer
) to service_role;

commit;
