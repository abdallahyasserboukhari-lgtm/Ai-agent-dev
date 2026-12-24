# Prompt: Phase 1 — Stabilize Supabase Auth Architecture and Identity Mapping

> Phase 1 only. Do **not** implement full sign-up/sign-in UI flows, registration DB creation, email verification, password recovery, sign-out wiring, route guards for dashboards, or admin review actions. Do **not** apply the migration remotely. Do **not** run `supabase db push`.

## Goal

Stabilize the foundational HackForge auth architecture so later phases can safely build on it:

1. Use a Supabase SSR client only for Supabase Auth / verified claims / cookie-session refresh.
2. Use a Supabase service-role client only for server-side application database access.
3. Resolve trusted identity as `auth.users.id` (`claims.sub`) -> `public.profiles.auth_user_id` -> internal `public.profiles.id` (+ role).
4. Keep authorization decisions server-side and based on trusted identity + DB state.
5. Fix proxy session-cookie refresh without adding role-based authorization in proxy and without breaking public routes.
6. Prepare (but do not apply) the required `profiles.auth_user_id` migration.

## Skills / docs used

- `.agents/skills/supabase/SKILL.md` (Supabase auth/SSR/security principles)
- `.agents/skills/supabase-postgres-best-practices/SKILL.md` (schema/migration safety)
- Next.js local docs inspected: `node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md` (present), prior project audit context
- Codebase audit (read-only) completed before this phase

## Existing code inspected

- `proxy.ts` — broken cookie propagation; redirects unauthenticated users away from public routes including `/`.
- `lib/supabase/server.ts` — mixed/incorrect env names (`NEXT_PUBLIC_*`), exports SSR client and service-role client but no clear separation; service-role client was not used by authz.
- `lib/auth/current-user.ts` — uses SSR/publishable client to query `profiles` table (RLS blocks it) and assumes `auth_user_id` column exists (it does not).
- `lib/auth/authorization.ts` — uses SSR client for DB reads; functional shape exists but wrong client / broken identity dependency.
- `lib/admin/requests.ts`, `lib/student/data.ts`, `lib/club/data.ts` — depend on authorization contexts and `ServerSupabaseClient` type.
- `supabase/migrations/20261224135402_create_hackforge_schema.sql` — `profiles` has no `auth_user_id`; RLS enabled, zero policies; server-only service-role model.
- `lib/supabase/database.types.ts` — profiles type lacks `auth_user_id`.
- `package.json` — has `@supabase/ssr`, `@supabase/supabase-js`; no zod.
- `.env.local` — empty (0 bytes).

## Decisions / assumptions

- **Env vars (server-side only, no `NEXT_PUBLIC_`):** `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (publishable/anon key, used only by server-side SSR auth client), `SUPABASE_SECRET_KEY` (service role, DB only). Remove `NEXT_PUBLIC_*` usage from server code.
- **Client split:** `createSupabaseAuthClient()` (SSR, cookies, publishable key) for `getClaims()`/auth session refresh only. `getServiceRoleClient()` (service role, no session persistence) for all application table reads/writes.
- **No app-table queries via publishable client:** `current-user` verifies claims with SSR client, then resolves profile mapping via service-role client.
- **Identity return:** `getCurrentActor()` returns `{ userId: string; role: "admin" | "student" | "club"; authUserId: string } | null` (trusted internal profile id + role) or null. No client-provided IDs.
- **Authorization:** `authorization.ts` uses `getCurrentActor()` and service-role DB reads for role/approval checks. It returns the service-role client as `client` for existing data readers (keeping server-only access model).
- **Proxy:** refresh session cookies using `request.cookies`/`response.cookies` pattern; call `getClaims()`; allow public routes (`/`, `/sign-in`, `/sign-up`, `/verify-email`, `/forgot-password`, `/auth/*`, `/application-pending`) and static assets; redirect unauthenticated users only for protected dashboard prefixes (`/admin`, `/student`, `/club`). No role/approval authorization in proxy.
- **No fake auth/data:** do not add simulated sign-in/sign-up behavior.
- **Migration not applied:** create SQL file only; show SQL and get explicit approval before any remote migration.

## Files likely to change

- `lib/supabase/server.ts`
- `lib/auth/current-user.ts`
- `lib/auth/authorization.ts`
- `proxy.ts`
- `lib/admin/requests.ts` (type import compatibility only, if needed)
- `lib/student/data.ts` (type import compatibility only, if needed)
- `lib/club/data.ts` (type import compatibility only, if needed)
- `supabase/migrations/20261224xxxxxx_add_profiles_auth_user_id.sql` (new file only; NOT applied)
- `prompts/phase-1-auth-architecture.md` (this file)

## Proposed migration SQL (NOT APPLIED — approval required)

```sql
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
```

**Safety implications (must be reviewed before approval):**
- Adds `auth_user_id` as nullable-at-DDL in this draft to avoid destructive failure mode on unexpected existing rows; application/RPC layer must treat it as required for all new mapped profiles. (If you prefer strict `NOT NULL`, confirm zero rows first; I can tighten before applying.)
- FK to `auth.users(id)` means only real Supabase Auth users can be referenced.
- `ON DELETE RESTRICT` protects application history.
- Unique constraint prevents duplicate profile mappings.
- Immutability trigger prevents identity remapping.
- No table drops, no data deletion, no RLS/grant changes.

## Implementation requirements

- `createSupabaseAuthClient()`:
  - uses `SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY`
  - server-only
  - cookie adapter for Next.js server context
  - used only for auth/claims/session operations
- `getServiceRoleClient()`:
  - uses `SUPABASE_URL` + `SUPABASE_SECRET_KEY`
  - server-only
  - no session persistence
  - used for application DB reads/writes
- `getCurrentActor()`:
  - calls `auth.getClaims()` via SSR auth client
  - extracts verified `sub`
  - looks up profile by `auth_user_id` via service-role client
  - returns trusted `{ userId, role, authUserId }` or null
  - never trusts client input
- `authorization.ts`:
  - uses `getCurrentActor()`
  - uses service-role client for profile/request/role-profile reads
  - returns null on missing/invalid/unauthorized state
- `proxy.ts`:
  - refreshes auth cookies correctly
  - preserves public routes
  - redirects only unauthenticated access to protected dashboard routes
  - no role-based authorization
  - no open redirect logic

## Security requirements

- Never expose `SUPABASE_SECRET_KEY`.
- Never use publishable-key client for app-table reads.
- Never trust user-supplied role/user IDs.
- Keep service-role DB access server-only.
- Do not add fake auth/data.

## Acceptance criteria

- Code compiles for touched files (`tsc --noEmit` may still fail due to known pre-existing unrelated errors; report honestly).
- No `NEXT_PUBLIC_` Supabase env vars referenced in server code.
- No app-table `.from(...)` calls on publishable SSR auth client.
- `getCurrentActor()` and authorization contexts use service-role DB lookups.
- Proxy refreshes cookies and preserves public routes.
- Migration SQL file exists but is not applied.

## Checks to run

- `npx tsc --noEmit` (report existing unrelated failures separately)
- `npm run lint` (report result)

## Manual test steps (after env + migration approval)

- With empty env: app should not expose secrets; auth-dependent paths should fail safely.
- After setting `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` and applying approved migration: sign-in/session refresh can be tested in Phase 2.
- Confirm proxy allows `/`, `/sign-in`, `/sign-up`, `/forgot-password`, `/verify-email`.
- Confirm unauthenticated `/admin`, `/student`, `/club` redirect to `/sign-in`.

## Out of scope

- Real sign-up/sign-in actions
- Registration DB writes
- Email verification / password recovery / sign-out UI wiring
- Dashboard guards / application-pending real status
- Admin review actions
- Remote migration application
