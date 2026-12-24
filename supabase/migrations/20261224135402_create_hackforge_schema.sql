-- HackForge core database schema
--
-- Identity model:
--   * The database is independent of any external identity provider.
--   * profiles.id is the application's internal UUID user identifier.
--   * There is no foreign key to an external authentication schema.
--   * Authentication is UI-only at present; writes will later be performed by
--     trusted server operations using service_role.
--
-- Access model:
--   * All application access is server-only through the Supabase secret key
--     (service_role). RLS is enabled on every table and anon/authenticated have
--     no table privileges, so the Data API cannot read or write these tables.
--   * No RLS policies are created while access is server-only only.
--
-- Future Supabase Auth / browser access requirements (do not enable casually):
--   * Add explicit ownership-aware policies with `TO authenticated` and
--     `USING` predicates based on `(select auth.uid())`.
--   * UPDATE policies must have both `USING` and `WITH CHECK` and a matching
--     SELECT policy (UPDATE requires SELECT).
--   * Authorization must rely only on verified server-derived identity and
--     persisted application roles, never on request metadata claims.
--   * Keep views `security_invoker = true` and avoid elevated-privilege
--     function attributes.
--   * Never expose the Supabase secret key to browser code or public env vars.
--
-- Application-history policy:
--   * Current policy is one student application per account and one club
--     application per account (UNIQUE user_id). Rejected applications are kept.
--   * A future resubmission feature must preserve history instead of
--     overwriting prior decisions: archive the previous request row (or add an
--     append-only application history table keyed by user_id) and replace the
--     unconditional UNIQUE(user_id) with a partial unique index on pending
--     applications, e.g. UNIQUE (user_id) WHERE status = 'pending'.
--
-- Rules enforced by ordinary constraints and indexes:
--   * Enum values, role-specific profile/request ownership (composite FKs),
--     immutable profile roles (trigger), one request per account/event,
--     event_requests club must match the event owner (composite FK), date
--     order, registration deadline vs start date, team size range, participant
--     limit >= 1, venue for non-online events, duplicate registrations and
--     team memberships, and a maximum of one lead per team (partial unique
--     index).
--
-- Rules enforced by triggers (cross-row / cross-table integrity):
--   * Event registration: approved student, approved + published event,
--     registration deadline, max participant capacity (event row locked for
--     concurrent registrations).
--   * Team creation: approved creator registered for the active event, team
--     capacity within the event's team size range; creator is auto-added as
--     team lead.
--   * Team membership: approved student registered for the team's event,
--     approved + published event, open-team check for joins, team capacity and
--     concurrency (team row locked for concurrent joins), immutable membership
--     identity, exactly one lead.
--
-- Rules that still require future server/transaction discipline:
--   * Event eligibility is stored as free text and must be interpreted and
--     enforced by the trusted server mutation before registration/team joins.
--   * Event submission/approval must validate dates at submission time
--     (e.g. registration deadline not in the past) and update event_requests
--     + events.published_at in one transaction.
--   * Event registration, team creation, and team join mutations must run in
--     transactions and return truthful results. The triggers lock the event or
--     team row for concurrent inserts and enforce database invariants; the
--     server mutation remains responsible for authorization, workflow errors,
--     and eligibility rules.
--   * Admin-only role assignment/provisioning must remain server/manual only;
--     public registration must never accept an admin role. Role updates are
--     also blocked at the database level by profiles_prevent_role_change.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.app_role as enum ('admin', 'student', 'club');
create type public.request_status as enum ('pending', 'approved', 'rejected');
create type public.event_format as enum ('in_person', 'online', 'hybrid');
create type public.team_member_role as enum ('lead', 'member');
create type public.team_member_status as enum ('joined');

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  role public.app_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_id_role_key unique (id, role)
);

-- No admin seed is inserted. Admin profiles are provisioned only by a
-- trusted manual/server process, never by public registration.

-- ---------------------------------------------------------------------------
-- Role-specific profiles
-- ---------------------------------------------------------------------------

create table public.student_profiles (
  user_id uuid primary key,
  role public.app_role not null default 'student',
  full_name text not null check (length(btrim(full_name)) > 0),
  personal_email text not null check (position('@' in personal_email) > 1),
  university text not null check (length(btrim(university)) > 0),
  university_email text not null check (position('@' in university_email) > 1),
  field_of_study text not null check (length(btrim(field_of_study)) > 0),
  academic_year text not null check (
    academic_year in ('1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate')
  ),
  skills text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_profiles_role_is_student check (role = 'student'),
  constraint student_profiles_user_role_fkey foreign key (user_id, role)
    references public.profiles (id, role) on delete cascade
);

create table public.club_profiles (
  user_id uuid primary key,
  role public.app_role not null default 'club',
  name text not null check (length(btrim(name)) > 0),
  university text not null check (length(btrim(university)) > 0),
  description text not null check (length(btrim(description)) > 0),
  website text,
  representative_full_name text not null check (length(btrim(representative_full_name)) > 0),
  representative_email text not null check (position('@' in representative_email) > 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint club_profiles_role_is_club check (role = 'club'),
  constraint club_profiles_user_role_fkey foreign key (user_id, role)
    references public.profiles (id, role) on delete cascade
);

-- ---------------------------------------------------------------------------
-- Student and club application requests
-- ---------------------------------------------------------------------------

create table public.student_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.student_profiles (user_id) on delete restrict,
  status public.request_status not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete set null,
  constraint student_requests_user_id_key unique (user_id),
  constraint student_requests_review_consistency check (
    (status = 'pending' and reviewed_at is null)
    or (status <> 'pending' and reviewed_at is not null)
  )
);

create table public.club_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.club_profiles (user_id) on delete restrict,
  status public.request_status not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete set null,
  constraint club_requests_user_id_key unique (user_id),
  constraint club_requests_review_consistency check (
    (status = 'pending' and reviewed_at is null)
    or (status <> 'pending' and reviewed_at is not null)
  )
);

-- ---------------------------------------------------------------------------
-- Events and event requests
-- ---------------------------------------------------------------------------

create table public.events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.club_profiles (user_id) on delete restrict,
  title text not null check (length(btrim(title)) > 0),
  description text not null check (length(btrim(description)) > 0),
  category text not null check (
    category in ('Coding', 'Hackathon', 'Design Sprint', 'Capture The Flag')
  ),
  start_date date not null,
  end_date date not null,
  format public.event_format not null,
  venue text,
  registration_deadline date not null,
  registration_link text not null check (length(btrim(registration_link)) > 0),
  team_min_size smallint not null,
  team_max_size smallint not null,
  eligibility text not null check (length(btrim(eligibility)) > 0),
  contact_email text not null check (position('@' in contact_email) > 1),
  rules_url text,
  max_participants integer,
  banner_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_date_order_check check (end_date >= start_date),
  constraint events_registration_deadline_check check (registration_deadline <= start_date),
  constraint events_team_size_check check (
    team_min_size >= 1 and team_max_size >= team_min_size
  ),
  constraint events_max_participants_check check (
    max_participants is null or max_participants >= 1
  ),
  constraint events_venue_check check (
    format = 'online' or (venue is not null and length(btrim(venue)) > 0)
  ),
  constraint events_id_club_key unique (id, club_id)
);

create table public.event_requests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  club_id uuid not null references public.club_profiles (user_id) on delete restrict,
  status public.request_status not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete set null,
  constraint event_requests_event_id_key unique (event_id),
  constraint event_requests_event_club_fkey foreign key (event_id, club_id)
    references public.events (id, club_id) on delete cascade,
  constraint event_requests_review_consistency check (
    (status = 'pending' and reviewed_at is null)
    or (status <> 'pending' and reviewed_at is not null)
  )
);

-- ---------------------------------------------------------------------------
-- Event registrations
-- ---------------------------------------------------------------------------

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  student_id uuid not null references public.student_profiles (user_id) on delete cascade,
  registered_at timestamptz not null default now(),
  constraint event_registrations_event_student_key unique (event_id, student_id)
);

-- ---------------------------------------------------------------------------
-- Teams and team members
-- ---------------------------------------------------------------------------

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  created_by uuid not null references public.student_profiles (user_id) on delete restrict,
  name text not null check (length(btrim(name)) > 0),
  looking_for text[] not null default '{}',
  max_members smallint not null check (max_members >= 1),
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  student_id uuid not null references public.student_profiles (user_id) on delete cascade,
  role public.team_member_role not null default 'member',
  status public.team_member_status not null default 'joined',
  joined_at timestamptz not null default now(),
  constraint team_members_team_student_key unique (team_id, student_id)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index profiles_role_idx on public.profiles (role);

create index student_requests_status_submitted_idx
  on public.student_requests (status, submitted_at desc);
create index student_requests_reviewed_by_idx on public.student_requests (reviewed_by);

create index club_requests_status_submitted_idx
  on public.club_requests (status, submitted_at desc);
create index club_requests_reviewed_by_idx on public.club_requests (reviewed_by);

create index events_club_id_idx on public.events (club_id);
create index events_published_at_idx on public.events (published_at);

create index event_requests_club_submitted_idx
  on public.event_requests (club_id, submitted_at desc);
create index event_requests_status_submitted_idx
  on public.event_requests (status, submitted_at desc);
create index event_requests_reviewed_by_idx on public.event_requests (reviewed_by);

create index event_registrations_student_registered_idx
  on public.event_registrations (student_id, registered_at desc);

create index teams_event_open_idx on public.teams (event_id, is_open);
create index teams_created_by_idx on public.teams (created_by);

create index team_members_student_joined_idx
  on public.team_members (student_id, joined_at desc);
create unique index team_members_one_lead_per_team_idx
  on public.team_members (team_id) where role = 'lead';

-- ---------------------------------------------------------------------------
-- Trigger functions (SECURITY INVOKER, empty search_path)
-- ---------------------------------------------------------------------------

create function public.profiles_prevent_role_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    raise exception 'Profile role cannot be changed';
  end if;

  return new;
end;
$$;

create trigger profiles_prevent_role_change
before update of role on public.profiles
for each row execute function public.profiles_prevent_role_change();

create function public.enforce_event_registration_rules()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_event public.events%rowtype;
  v_request_status public.request_status;
  v_approved_student boolean;
  v_count integer;
begin
  -- Lock the event row so concurrent registrations cannot exceed capacity.
  select e.*
    into v_event
  from public.events e
  where e.id = new.event_id
  for update;

  if not found then
    raise exception 'Event does not exist';
  end if;

  select er.status
    into v_request_status
  from public.event_requests er
  where er.event_id = new.event_id;

  if v_request_status is distinct from 'approved' or v_event.published_at is null then
    raise exception 'Event is not approved and published for registration';
  end if;

  if v_event.registration_deadline < current_date then
    raise exception 'Event registration deadline has passed';
  end if;

  select exists (
    select 1
    from public.student_requests sr
    where sr.user_id = new.student_id and sr.status = 'approved'
  ) into v_approved_student;

  if not v_approved_student then
    raise exception 'Only approved students can register for events';
  end if;

  if v_event.max_participants is not null then
    if tg_op = 'INSERT' then
      select count(*) into v_count
      from public.event_registrations r
      where r.event_id = new.event_id;
    else
      select count(*) into v_count
      from public.event_registrations r
      where r.event_id = new.event_id and r.id <> new.id;
    end if;

    if v_count >= v_event.max_participants then
      raise exception 'Event has reached its maximum number of participants';
    end if;
  end if;

  return new;
end;
$$;

create trigger enforce_event_registration_rules
before insert or update of event_id, student_id on public.event_registrations
for each row execute function public.enforce_event_registration_rules();

create function public.enforce_team_rules()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_event public.events%rowtype;
  v_request_status public.request_status;
  v_registered boolean;
  v_approved_student boolean;
  v_member_count integer;
begin
  if tg_op = 'UPDATE' then
    if new.event_id <> old.event_id or new.created_by <> old.created_by then
      raise exception 'Team event and creator cannot be changed';
    end if;
  end if;

  select e.*
    into v_event
  from public.events e
  where e.id = new.event_id
  for update;

  if not found then
    raise exception 'Event does not exist';
  end if;

  select er.status
    into v_request_status
  from public.event_requests er
  where er.event_id = new.event_id;

  if v_request_status is distinct from 'approved' or v_event.published_at is null then
    raise exception 'Team must belong to an approved and published event';
  end if;

  select exists (
    select 1
    from public.event_registrations er
    where er.event_id = new.event_id and er.student_id = new.created_by
  ) into v_registered;

  if not v_registered then
    raise exception 'Team creator must be registered for the event';
  end if;

  select exists (
    select 1
    from public.student_requests sr
    where sr.user_id = new.created_by and sr.status = 'approved'
  ) into v_approved_student;

  if not v_approved_student then
    raise exception 'Only approved students can create teams';
  end if;

  if new.max_members < v_event.team_min_size or new.max_members > v_event.team_max_size then
    raise exception 'Team capacity must be within the event team size range';
  end if;

  if tg_op = 'UPDATE' then
    select count(*) into v_member_count
    from public.team_members tm
    where tm.team_id = new.id;

    if new.max_members < v_member_count then
      raise exception 'Team capacity cannot be lower than the current member count';
    end if;
  end if;

  return new;
end;
$$;

create trigger enforce_team_rules
before insert or update of event_id, created_by, max_members on public.teams
for each row execute function public.enforce_team_rules();

create function public.teams_create_lead_member()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.team_members (team_id, student_id, role, status)
  values (new.id, new.created_by, 'lead', 'joined');

  return new;
end;
$$;

create trigger teams_create_lead_member
after insert on public.teams
for each row execute function public.teams_create_lead_member();

create function public.enforce_team_member_rules()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_team public.teams%rowtype;
  v_event public.events%rowtype;
  v_request_status public.request_status;
  v_registered boolean;
  v_approved_student boolean;
  v_count integer;
begin
  if tg_op = 'UPDATE' then
    if new.team_id <> old.team_id or new.student_id <> old.student_id then
      raise exception 'Team membership identity cannot be changed';
    end if;
  end if;

  -- Lock the team row so concurrent joins cannot exceed team capacity.
  select * into v_team
  from public.teams t
  where t.id = new.team_id
  for update;

  if not found then
    raise exception 'Team does not exist';
  end if;

  select e.*
    into v_event
  from public.events e
  where e.id = v_team.event_id;

  if not found then
    raise exception 'Team event does not exist';
  end if;

  select er.status
    into v_request_status
  from public.event_requests er
  where er.event_id = v_team.event_id;

  if v_request_status is distinct from 'approved' or v_event.published_at is null then
    raise exception 'Team must belong to an approved and published event';
  end if;

  select exists (
    select 1
    from public.event_registrations er
    where er.event_id = v_team.event_id and er.student_id = new.student_id
  ) into v_registered;

  if not v_registered then
    raise exception 'Team membership requires registration for the same event';
  end if;

  select exists (
    select 1
    from public.student_requests sr
    where sr.user_id = new.student_id and sr.status = 'approved'
  ) into v_approved_student;

  if not v_approved_student then
    raise exception 'Only approved students can join teams';
  end if;

  if tg_op = 'INSERT' then
    if new.role = 'member' and not v_team.is_open then
      raise exception 'Team is not open for new members';
    end if;

    select count(*) into v_count
    from public.team_members tm
    where tm.team_id = new.team_id;

    if v_count >= v_team.max_members then
      raise exception 'Team has reached its maximum number of members';
    end if;
  end if;

  return new;
end;
$$;

create trigger enforce_team_member_rules
before insert or update of team_id, student_id on public.team_members
for each row execute function public.enforce_team_member_rules();

create function public.protect_team_lead()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if old.role = 'lead' and new.role <> 'lead' then
      raise exception 'Team must have exactly one lead';
    end if;
  elsif tg_op = 'DELETE' then
    -- Allow cascade deletion when the parent team itself is being deleted;
    -- otherwise block removing the team's sole lead.
    if old.role = 'lead' and exists (
      select 1 from public.teams t where t.id = old.team_id
    ) then
      raise exception 'Team must have exactly one lead';
    end if;
  end if;

  return coalesce(new, old);
end;
$$;

create trigger protect_team_lead
before delete or update of role, team_id, student_id on public.team_members
for each row execute function public.protect_team_lead();

revoke all on function public.profiles_prevent_role_change() from public, anon, authenticated;
revoke all on function public.enforce_event_registration_rules() from public, anon, authenticated;
revoke all on function public.enforce_team_rules() from public, anon, authenticated;
revoke all on function public.teams_create_lead_member() from public, anon, authenticated;
revoke all on function public.enforce_team_member_rules() from public, anon, authenticated;
revoke all on function public.protect_team_lead() from public, anon, authenticated;

grant execute on function public.profiles_prevent_role_change() to service_role;
grant execute on function public.enforce_event_registration_rules() to service_role;
grant execute on function public.enforce_team_rules() to service_role;
grant execute on function public.teams_create_lead_member() to service_role;
grant execute on function public.enforce_team_member_rules() to service_role;
grant execute on function public.protect_team_lead() to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security and grants (server-only access model)
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.student_profiles enable row level security;
alter table public.club_profiles enable row level security;
alter table public.student_requests enable row level security;
alter table public.club_requests enable row level security;
alter table public.events enable row level security;
alter table public.event_requests enable row level security;
alter table public.event_registrations enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;

revoke all on schema public from anon, authenticated;
grant usage on schema public to service_role;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.student_profiles from anon, authenticated;
revoke all on table public.club_profiles from anon, authenticated;
revoke all on table public.student_requests from anon, authenticated;
revoke all on table public.club_requests from anon, authenticated;
revoke all on table public.events from anon, authenticated;
revoke all on table public.event_requests from anon, authenticated;
revoke all on table public.event_registrations from anon, authenticated;
revoke all on table public.teams from anon, authenticated;
revoke all on table public.team_members from anon, authenticated;

grant select, insert, update, delete on table public.profiles to service_role;
grant select, insert, update, delete on table public.student_profiles to service_role;
grant select, insert, update, delete on table public.club_profiles to service_role;
grant select, insert, update, delete on table public.student_requests to service_role;
grant select, insert, update, delete on table public.club_requests to service_role;
grant select, insert, update, delete on table public.events to service_role;
grant select, insert, update, delete on table public.event_requests to service_role;
grant select, insert, update, delete on table public.event_registrations to service_role;
grant select, insert, update, delete on table public.teams to service_role;
grant select, insert, update, delete on table public.team_members to service_role;
