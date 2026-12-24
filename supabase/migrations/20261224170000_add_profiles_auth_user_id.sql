-- Phase 1: map application profiles to Supabase Auth users.
--
-- SAFETY / INTENT
-- - profiles.id remains the internal application UUID used by all existing FKs.
-- - auth_user_id stores the verified Supabase Auth user id (auth.users.id).
-- - NOT NULL + UNIQUE enforces a one-to-one mapping for every profile row.
-- - FK enforces that the referenced auth user exists.
-- - ON DELETE RESTRICT prevents deleting an auth.users row while an application
--   profile still references it (avoids orphaning application history).
-- - A trigger prevents auth_user_id reassignment after creation.
-- - No existing columns/tables/data are modified or removed.
-- - No RLS policies/grants are changed; server-only access model remains.
--
-- RISK / APPROVAL NOTE
-- - This migration adds a NOT NULL column with no default. It is safe when
--   public.profiles has zero rows (current known state from prior audit), but
--   it will FAIL if any profile row already exists. That failure is protective
--   (it avoids creating unmapped profiles). Confirm row count before applying.
-- - Requires auth.users to exist (standard Supabase project).
-- - DO NOT APPLY REMOTELY without explicit approval.

begin;

alter table public.profiles
  add column auth_user_id uuid not null;

alter table public.profiles
  add constraint profiles_auth_user_id_key unique (auth_user_id);

alter table public.profiles
  add constraint profiles_auth_user_id_fkey
  foreign key (auth_user_id)
  references auth.users (id)
  on delete restrict;

comment on column public.profiles.auth_user_id is
  'Supabase Auth user id (auth.users.id). Verified server-side; maps external auth identity to internal profiles.id.';

create or replace function public.profiles_prevent_auth_user_id_change()
returns trigger
language plpgsql
as $$
begin
  if new.auth_user_id is distinct from old.auth_user_id then
    raise exception 'profiles.auth_user_id is immutable once set';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_auth_user_id_change on public.profiles;
create trigger profiles_prevent_auth_user_id_change
before update on public.profiles
for each row
execute function public.profiles_prevent_auth_user_id_change();

commit;
