-- HackForge auth/registration/review RPCs (UNAPPLIED - requires approval).
--
-- Depends on: 20261224170000_add_profiles_auth_user_id.sql
-- Do NOT apply remotely without explicit approval.
--
-- Safety notes:
-- - Functions are SECURITY INVOKER (no privilege escalation). They are intended
--   to be called by the server using the service-role client after the server
--   has verified the actor. Service role bypasses RLS in this project model.
-- - No RLS policy/grant changes.
-- - No auth.users writes.
-- - Admin identity is passed as p_admin_profile_id (internal profiles.id) and
--   is verified inside review functions against public.profiles.role='admin'.
-- - Review transitions are atomic and only pending -> approved/rejected.

begin;

create or replace function public.register_student_account(
  p_auth_user_id uuid,
  p_full_name text,
  p_personal_email text,
  p_university text,
  p_university_email text,
  p_field_of_study text,
  p_academic_year text,
  p_skills text[]
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_profile_id uuid;
begin
  if p_auth_user_id is null then
    raise exception 'auth_user_id is required';
  end if;

  if exists (select 1 from public.profiles where auth_user_id = p_auth_user_id) then
    raise exception 'profile already exists for auth user';
  end if;

  insert into public.profiles (role, auth_user_id)
  values ('student', p_auth_user_id)
  returning id into v_profile_id;

  insert into public.student_profiles (
    user_id,
    role,
    full_name,
    personal_email,
    university_email,
    university,
    field_of_study,
    academic_year,
    skills
  ) values (
    v_profile_id,
    'student',
    p_full_name,
    p_personal_email,
    p_university_email,
    p_university,
    p_field_of_study,
    p_academic_year,
    coalesce(p_skills, array[]::text[])
  );

  insert into public.student_requests (user_id, status)
  values (v_profile_id, 'pending');

  return v_profile_id;
end;
$$;

create or replace function public.register_club_account(
  p_auth_user_id uuid,
  p_name text,
  p_university text,
  p_description text,
  p_website text,
  p_representative_full_name text,
  p_representative_email text
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_profile_id uuid;
begin
  if p_auth_user_id is null then
    raise exception 'auth_user_id is required';
  end if;

  if exists (select 1 from public.profiles where auth_user_id = p_auth_user_id) then
    raise exception 'profile already exists for auth user';
  end if;

  insert into public.profiles (role, auth_user_id)
  values ('club', p_auth_user_id)
  returning id into v_profile_id;

  insert into public.club_profiles (
    user_id,
    role,
    name,
    university,
    description,
    website,
    representative_full_name,
    representative_email
  ) values (
    v_profile_id,
    'club',
    p_name,
    p_university,
    p_description,
    nullif(trim(p_website), ''),
    p_representative_full_name,
    p_representative_email
  );

  insert into public.club_requests (user_id, status)
  values (v_profile_id, 'pending');

  return v_profile_id;
end;
$$;

create or replace function public.review_student_request(
  p_admin_profile_id uuid,
  p_request_id uuid,
  p_decision public.request_status
)
returns public.student_requests
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_admin_role public.app_role;
  v_row public.student_requests;
begin
  if p_decision not in ('approved', 'rejected') then
    raise exception 'invalid decision';
  end if;

  select role into v_admin_role from public.profiles where id = p_admin_profile_id;
  if v_admin_role is distinct from 'admin' then
    raise exception 'not authorized';
  end if;

  select * into v_row
  from public.student_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'request not found';
  end if;

  if v_row.status <> 'pending' then
    raise exception 'request already reviewed';
  end if;

  update public.student_requests
  set status = p_decision,
      reviewed_at = now(),
      reviewed_by = p_admin_profile_id
  where id = p_request_id
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.review_club_request(
  p_admin_profile_id uuid,
  p_request_id uuid,
  p_decision public.request_status
)
returns public.club_requests
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_admin_role public.app_role;
  v_row public.club_requests;
begin
  if p_decision not in ('approved', 'rejected') then
    raise exception 'invalid decision';
  end if;

  select role into v_admin_role from public.profiles where id = p_admin_profile_id;
  if v_admin_role is distinct from 'admin' then
    raise exception 'not authorized';
  end if;

  select * into v_row
  from public.club_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'request not found';
  end if;

  if v_row.status <> 'pending' then
    raise exception 'request already reviewed';
  end if;

  update public.club_requests
  set status = p_decision,
      reviewed_at = now(),
      reviewed_by = p_admin_profile_id
  where id = p_request_id
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.review_event_request(
  p_admin_profile_id uuid,
  p_request_id uuid,
  p_decision public.request_status
)
returns public.event_requests
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_admin_role public.app_role;
  v_row public.event_requests;
begin
  if p_decision not in ('approved', 'rejected') then
    raise exception 'invalid decision';
  end if;

  select role into v_admin_role from public.profiles where id = p_admin_profile_id;
  if v_admin_role is distinct from 'admin' then
    raise exception 'not authorized';
  end if;

  select * into v_row
  from public.event_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'request not found';
  end if;

  if v_row.status <> 'pending' then
    raise exception 'request already reviewed';
  end if;

  update public.event_requests
  set status = p_decision,
      reviewed_at = now(),
      reviewed_by = p_admin_profile_id
  where id = p_request_id
  returning * into v_row;

  -- Keep event publication state in sync atomically.
  if p_decision = 'approved' then
    update public.events
    set published_at = coalesce(published_at, now()),
        updated_at = now()
    where id = v_row.event_id;
  else
    update public.events
    set published_at = null,
        updated_at = now()
    where id = v_row.event_id;
  end if;

  return v_row;
end;
$$;


create or replace function public.submit_event_request(
  p_club_id uuid,
  p_title text,
  p_description text,
  p_category text,
  p_start_date date,
  p_end_date date,
  p_format public.event_format,
  p_venue text,
  p_registration_deadline date,
  p_registration_link text,
  p_team_min_size smallint,
  p_team_max_size smallint,
  p_eligibility text,
  p_contact_email text,
  p_rules_url text,
  p_max_participants integer
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_event_id uuid;
  v_request_id uuid;
  v_club_role public.app_role;
  v_request_status public.request_status;
begin
  select role into v_club_role from public.profiles where id = p_club_id;
  if v_club_role is distinct from 'club' then
    raise exception 'not authorized';
  end if;

  select status into v_request_status from public.club_requests where user_id = p_club_id;
  if v_request_status is distinct from 'approved' then
    raise exception 'club not approved';
  end if;

  insert into public.events (
    club_id, title, description, category, start_date, end_date, format, venue,
    registration_deadline, registration_link, team_min_size, team_max_size,
    eligibility, contact_email, rules_url, max_participants, published_at
  ) values (
    p_club_id, p_title, p_description, p_category, p_start_date, p_end_date, p_format, nullif(trim(p_venue), ''),
    p_registration_deadline, p_registration_link, p_team_min_size, p_team_max_size,
    p_eligibility, p_contact_email, nullif(trim(p_rules_url), ''), p_max_participants, null
  ) returning id into v_event_id;

  insert into public.event_requests (event_id, club_id, status)
  values (v_event_id, p_club_id, 'pending')
  returning id into v_request_id;

  return v_request_id;
end;
$$;

commit;
