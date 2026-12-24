# Supabase Database and Data Access

**Status:** Executed on 2026-12-24 after user approval of the corrected specification.

## Goal

Implement the HackForge Supabase database foundation and replace every unavailable reader stub with real, server-only Supabase queries:

- Remove Clerk completely from the application runtime, dependencies, configuration, environment variables, metadata, IDs, and middleware.
- Do not introduce a replacement authentication provider or Supabase Auth. Authentication remains UI-only in this phase; `getCurrentActor()` returns `null`.
- Keep the database independent of external authentication providers: `profiles.id` is an internal `uuid`, with no foreign key to an external auth schema. Never accept a browser-supplied user ID, role, or approval status as proof of identity or authorization.
- Add the Supabase CLI project configuration and exactly one migration creating the ten core entities: `profiles`, `student_profiles`, `club_profiles`, `student_requests`, `club_requests`, `events`, `event_requests`, `event_registrations`, `teams`, and `team_members`.
- Enforce schema integrity: role-specific profiles, immutable profile roles, one application per account with rejected applications preserved, event owner matching `event_requests.club_id`, approved + published visibility, date/deadline/team-size/participant checks, nullable venue for online events, one registration per student/event, approved students only, registration deadline/capacity/concurrency enforcement, registered team creators/members, creator auto-member as `lead`, exactly one lead per team, duplicate membership prevention, team capacity, and open-team joining rules.
- Add the generated database types, a server-only Supabase client, and server-side authorization helpers.
- Implement all existing admin, student, and club readers with real Supabase queries while preserving their signatures and UI contracts. Return `unavailable` on missing configuration, missing/invalid authorization, or database errors; return `not_found` for missing/inaccessible detail records. Never return mock data, fake counts, or partial results.
- Keep all existing UI, auth screens, routes, and temporary production 404 gates unchanged.

**Explicitly out of scope:** authentication implementation, replacement auth provider, browser Supabase client, `@supabase/ssr`, registration/approval/event/team mutations, form wiring, route handlers/server actions, new UI, seed/demo data, remote Supabase deployment, and unrelated refactors.

## Skills and documentation read

- `.agents/skills/supabase/SKILL.md`: imperative CLI migrations, explicit grants, RLS on all public tables, no insecure authz shortcuts, exact pinned client dependency, server-only secret key.
- `.agents/skills/supabase-postgres-best-practices/SKILL.md`: constraints, foreign-key and composite indexes, RLS/security, schema design.
- Supabase docs consulted during planning: API keys (`SUPABASE_URL`, server-only `SUPABASE_SECRET_KEY`), RLS/grants, `supabase gen types typescript`, CLI v3.8.0 migration workflow.
- Next.js 16 docs in `node_modules/next/dist/docs/`: Cache Components, Server/Client boundaries, data fetching.
- Prior prompt context: `prompts/ui-only-authentication.md`, `prompts/admin-dashboard.md`, `prompts/student-dashboard-ui.md`, `prompts/student-workspace-navigation.md`, `prompts/club-dashboard-ui.md`.

## Existing code inspected

- `package.json` / `package-lock.json`: Next.js `16.5.3`, React `19.3.1`, Tailwind CSS `4.3.3`, `lucide-react`; scripts `dev`, `build`, `start`, `lint` (no `typecheck` script; use `npx tsc --noEmit`). Clerk was present before this task and has now been removed.
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`, Tailwind Turbopack loader.
- `app/layout.tsx`, `app/globals.css`: HackForge fonts/tokens, no Clerk provider/runtime.
- `.env.local`: empty after removing Clerk variables; `.env*` is gitignored. No `SUPABASE_URL` or `SUPABASE_SECRET_KEY` is configured locally.
- `lib/admin/requests.ts`, `lib/admin/types.ts`: admin reader signatures/row contracts (`getStudentRequests`, `getClubRequests`, `getEventRequests`, `getRecentRequests`).
- `lib/student/data.ts`, `lib/student/types.ts`: seven student readers and display models/filters.
- `lib/club/data.ts`, `lib/club/types.ts`, `lib/club/submissions.ts`: three club readers plus existing `countSubmissions`/`filterSubmissions`/parse helpers.
- `components/auth/sign-up-form.tsx`: established student fields (full name, personal email, university, university email, field of study, academic year, technical skills) and club fields (name, university, description, optional website, representative name/email). Passwords are auth-only and never stored.
- `components/club/submit-event-form.tsx`: established event fields (title, category, description, start/end date, format, venue, registration deadline, registration link, team size min/max, eligibility, contact email, optional rules URL, optional max participants, optional banner).
- `app/admin/*`, `app/student/*`, `app/club/*` and their components: unavailable/populated/empty contracts and temporary `NODE_ENV === "production"` 404 gates.

## Decisions and assumptions

1. **Identity model.** `profiles.id` is `uuid primary key default gen_random_uuid()`. It is not linked to `auth.users` or any external auth schema. Future authentication must resolve a verified session to this internal UUID inside `lib/auth/current-user.ts`; currently it returns `null`.
2. **Auth boundary.** `getCurrentActor(): Promise<{ userId: string } | null>` is the single trusted server seam. It never reads browser/localStorage/cookie-supplied IDs or accepts role/approval state from callers. Readers return `unavailable` while no actor exists.
3. **Server-only database access.** All reads use `@supabase/supabase-js` in server modules with `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The secret key maps to `service_role`, bypasses RLS, and is never exposed to client code, `NEXT_PUBLIC_*`, logs, or responses. There is no browser Supabase client and no `@supabase/ssr`.
4. **Strict database privileges.** RLS is enabled on all 10 public tables with no permissive policies. `anon` and `authenticated` have all table privileges and schema usage revoked. `service_role` receives schema usage, full table DML (`select, insert, update, delete`), and execute permission on the trigger functions. No elevated-privilege function attributes are used. Comments document the future ownership-aware policy requirements if browser/Supabase Auth access is ever approved.
5. **Application applications.** One student application per account and one club application per account via `UNIQUE(user_id)`. Rejected requests remain in the table and are never silently deleted. Resubmission history is intentionally not implemented now; the migration comments document the future append-only/partial-unique migration approach.
6. **Events.** Events store only established form fields. `event_requests` has `UNIQUE(event_id)` and a composite FK `(event_id, club_id)` to `events(id, club_id)`, ensuring a request belongs to the event's owning club. Students only see events whose request is `approved` and whose `events.published_at` is non-null.
7. **Statuses and verification.** All request statuses use `pending | approved | rejected`. `ClubProfile.verified` is derived from the approved `club_requests` row verified by authorization; no separate editable boolean column exists.
8. **Date semantics.** Participation status compares calendar dates (`YYYY-MM-DD`): `upcoming` before start, `ongoing` from start through end inclusive, `completed` after end. Display formatting is deterministic server-side (`en-GB` style, UTC for submitted timestamps). No timezone-dependent client hydration.
9. **Result mapping.** Missing config, missing/invalid actor, failed role/approval check, inconsistent rows, or database errors → `{ state: "unavailable" }`. Detail queries for a valid approved actor with a missing, non-registered, non-member, or non-approved/unpublished target → `{ state: "not_found" }`, after authorization and UUID validation. No partial rows.
10. **Safe logging.** Errors log only reader context plus error `code`/truncated `message`; never secrets, tokens, emails, names, skills, or rows. No `'use cache'` on user-specific readers.
11. **Dependency.** Add only exact-pinned `@supabase/supabase-js@2.121.0`. Do not upgrade Next/React/Tailwind or add other packages.
12. **Review follow-up decisions.**
    - `requireAdmin`, `requireApprovedStudent`, and `requireApprovedClub` are private to `lib/auth/authorization.ts`; consumers use only the exported trusted context functions (`getAdminContext`, `getApprovedStudentContext`, `getApprovedClubContext`).
    - `getCurrentActor()` returning `null` is intentional for this phase. Until trusted authentication is implemented, all protected dashboards remain in their truthful `unavailable` state; this is the main pre-auth functionality limitation, not a reader/database defect.
    - Authorization helpers return `null` for both failed authorization and database failures. This matches the current UI contract, while database failures are logged safely via `logDataAccessError`. A finer internal reason taxonomy can be added alongside the future authentication work if debugging requires it.
    - UUID validation is a malformed-input guard only. It does not prove an account exists; existence, role, and approval are established by persisted database lookups after authentication.

## Final schema

All objects live in `public`, created by `supabase/migrations/20261224135402_create_hackforge_schema.sql`.

### Enums

- `app_role`: `admin`, `student`, `club`
- `request_status`: `pending`, `approved`, `rejected`
- `event_format`: `in_person`, `online`, `hybrid`
- `team_member_role`: `lead`, `member`
- `team_member_status`: `joined`

### Tables and relationships

1. `profiles`: `id uuid pk`, `role app_role`, timestamps, `UNIQUE(id, role)`.
2. `student_profiles`: `user_id uuid pk`, `role app_role default 'student'` with check `role = 'student'`, composite FK `(user_id, role) → profiles(id, role)` cascade; personal/university fields, academic year check, `skills text[]`, timestamps.
3. `club_profiles`: `user_id uuid pk`, `role app_role default 'club'` with check `role = 'club'`, composite FK `(user_id, role) → profiles(id, role)` cascade; club name/university/description/website/representative fields, timestamps.
4. `student_requests`: `id uuid pk`, `user_id uuid unique` FK `student_profiles(user_id)` restrict, status default `pending`, submitted/reviewed timestamps, `reviewed_by → profiles(id)` set null, review-consistency check.
5. `club_requests`: same shape, `user_id` FK `club_profiles(user_id)` restrict.
6. `events`: `id uuid pk`, `club_id → club_profiles(user_id)` restrict, established event fields, `format`, nullable `venue`, checks for date order, deadline `<= start_date`, team size range, max participants `>= 1`, and venue required for non-online events, `published_at`, `UNIQUE(id, club_id)`, timestamps.
7. `event_requests`: `id uuid pk`, `event_id uuid unique`, `club_id`, status/review fields; composite FK `(event_id, club_id) → events(id, club_id)` cascade and `club_id → club_profiles(user_id)` restrict; review-consistency check.
8. `event_registrations`: `id uuid pk`, `event_id → events(id)` cascade, `student_id → student_profiles(user_id)` cascade, `registered_at`, `UNIQUE(event_id, student_id)`.
9. `teams`: `id uuid pk`, `event_id → events(id)` cascade, `created_by → student_profiles(user_id)` restrict, `name`, `looking_for text[]`, `max_members smallint check >= 1`, `is_open boolean default true`, timestamps.
10. `team_members`: `id uuid pk`, `team_id → teams(id)` cascade, `student_id → student_profiles(user_id)` cascade, `role default 'member'`, `status default 'joined'`, `joined_at`, `UNIQUE(team_id, student_id)`.

### Indexes

- `profiles(role)`
- `student_requests(status, submitted_at desc)`, `(reviewed_by)`
- `club_requests(status, submitted_at desc)`, `(reviewed_by)`
- `events(club_id)`, `(published_at)`
- `event_requests(club_id, submitted_at desc)`, `(status, submitted_at desc)`, `(reviewed_by)`
- `event_registrations(student_id, registered_at desc)` (unique `(event_id, student_id)` covers the event prefix)
- `teams(event_id, is_open)`, `(created_by)`
- `team_members(student_id, joined_at desc)` (unique `(team_id, student_id)` covers the team prefix)
- `UNIQUE INDEX team_members(team_id) WHERE role = 'lead'` — at most one lead per team

### Trigger functions (all SECURITY INVOKER, empty `search_path`)

- `profiles_prevent_role_change`: blocks changing `profiles.role`.
- `enforce_event_registration_rules`: locks the event row `FOR UPDATE`, requires approved + published event, registration deadline not passed, approved student, and max-participant capacity.
- `enforce_team_rules`: locks the event row, requires approved + published event, approved registered creator, team `max_members` within the event's team-size range, and (on update) capacity not below current members; blocks changing event/creator.
- `teams_create_lead_member`: after team insert, inserts the creator as `lead` / `joined`.
- `enforce_team_member_rules`: locks the team row `FOR UPDATE`, requires approved + published event, approved student registered for the team's event, open team for new `member` joins, and team capacity; blocks changing membership identity.
- `protect_team_lead`: blocks deleting or demoting a team lead while the team exists; allows cascade teardown when the parent team is deleted.

All trigger functions revoke execute from `public`, `anon`, and `authenticated`, and grant execute to `service_role`.

### Rules intentionally left to future trusted server mutations (documented in migration)

- Interpreting free-text event eligibility before registration/team joins.
- Validating event submission-time dates (e.g. deadline not in the past) and atomically approving/publishing (`event_requests.status` + `events.published_at`).
- Performing registration/team/join mutations in transactions with authorization and workflow error messaging.
- Admin provisioning only through a trusted manual/server process; no admin seed or public admin role path.

### Row Level Security and grants

- `ENABLE ROW LEVEL SECURITY` on all 10 tables; zero RLS policies.
- `REVOKE ALL ON SCHEMA public FROM anon, authenticated`; `GRANT USAGE ON SCHEMA public TO service_role`.
- `REVOKE ALL` on all 10 tables from `anon`, `authenticated`.
- `GRANT SELECT, INSERT, UPDATE, DELETE` on all 10 tables to `service_role`.
- No seed data, no elevated-privilege function attributes, no insecure request-metadata authorization.

## Files created / modified / removed

### Created

- `supabase/config.jsonc` (Supabase CLI project config, generated by `npx --yes supabase@3.8.0 init --yes`)
- `supabase/.gitignore`
- `supabase/README.md`
- `supabase/migrations/20261224135402_create_hackforge_schema.sql` (created with `supabase migration new`, hand-authored SQL)
- `lib/supabase/server.ts` — server-only client (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, session persistence disabled) and safe error logger
- `lib/supabase/database.types.ts` — generated from the validated local schema with Supabase CLI v3.8.0 and formatted; regeneration command in header
- `lib/auth/current-user.ts` — trusted server identity seam returning `null`
- `lib/auth/authorization.ts` — private `requireAdmin`, `requireApprovedStudent`, `requireApprovedClub` helpers plus exported `get*Context` functions; verifies role before role-specific reads and validates UUID format
- `lib/format/dates.ts` — shared deterministic date/range/participation helpers

### Modified

- `lib/admin/requests.ts` — all four real Supabase admin readers
- `lib/admin/format.ts` — re-exports shared `formatSubmittedAt`
- `lib/student/data.ts` — all seven real Supabase student readers
- `lib/club/data.ts` — all three real Supabase club readers
- `package.json`, `package-lock.json` — removed `@clerk/nextjs`; added exact `@supabase/supabase-js@2.121.0`
- `app/student/layout.tsx` — comment updated to remove Clerk reference; production gate unchanged
- `.gitignore` — removed `.clerk/` entry
- `supabase/config.jsonc` — removed generated Clerk third-party provider block

### Removed / cleaned

- `@clerk/nextjs` dependency and all Clerk imports, config, metadata IDs, middleware, environment variables, and runtime references
- `.clerk/` local directory
- Clerk variables from `.env.local` (file is now empty; still gitignored)

## Reader implementation

- **Admin (`lib/admin/requests.ts`)**:
  - `getStudentRequests(status)`: admin only; student requests joined to student profiles; optional status filter; newest first (`submitted_at desc, id desc`); explicit columns; maps name/university/email/skills/status/submittedAt.
  - `getClubRequests(status)`: same pattern mapped to club name and description.
  - `getEventRequests(status)`: same pattern joined to event title and submitting club name via composite-safe lookups.
  - `getRecentRequests()`: admin only; newest 10 per category fetched, merged newest-first with deterministic ID/category tie-breaking, returns latest 10 total with category labels and profile/event names.
  - Any failed lookup or missing related row returns `unavailable` rather than partial data.
- **Student (`lib/student/data.ts`)**:
  - `getStudentShellData()`: approved student only; profile from authorized student row.
  - `getStudentOverview()`: profile, own registered events restricted to approved + published events, deterministic participation ordering, formatted date/format/organizer, and active team resolved from most recently joined membership on an accessible event with real member count.
  - `getStudentEvents(filter)`: same accessible registered events; server-side status filter and case-insensitive title/organizer search; deterministic ordering.
  - `getEventWorkspace(eventId)`: approved student, UUID-validated after auth; requires own registration and approved + published event; returns event details and open teams for that event only with real joined member counts. Missing/inaccessible → `not_found`.
  - `getActiveEventWorkspace()`: most recently registered accessible event; none → `not_found`.
  - `getTeamSpace(teamId)`: approved student, UUID-validated after auth; requires own team membership, team's event approved + published, and own event registration; returns team summary and joined members (lead first, then join time/id) from student profiles. Non-member/inaccessible → `not_found` without exposing member data.
  - `getActiveTeamSpace()`: resolves most recent valid accessible team membership; none → `not_found`.
- **Club (`lib/club/data.ts`)**:
  - `getClubShellData()`: approved club only; `verified` derived as true only after approval.
  - `getClubOverview()`: own `event_requests` scoped by `club_id = actor`, own events scoped by `club_id`; counts over all own submissions; recent slice of up to 3; newest first.
  - `getClubSubmissions(filter)`: same all-own rows; counts over all own submissions; rows filtered via existing `filterSubmissions`; deterministic ordering.
- Shared behavior: explicit selected columns, no `select("*")`, batched related lookups (no per-row N+1), safe catches at reader boundaries, no cache directives.

## Security requirements verified

- Secret key only read in `lib/supabase/server.ts`; no `NEXT_PUBLIC_SUPABASE*`, browser client, or secret values in source/logs/client bundles.
- Server-only seams protect auth/client modules; readers authorize before data queries and scope every query to actor (`student_id`, `club_id`, `team_id` + membership).
- Pending/rejected students and clubs fail authorization; non-registered students cannot open event workspaces; non-members cannot open team spaces or read member emails; clubs cannot read other clubs' events/submissions; admin readers require persisted admin role.
- Role/approval/ID values are never accepted from browser input; UUID validation rejects malformed IDs, while account existence, role, and approval come only from persisted database lookups.
- Authorization role/approval helpers stay private to `lib/auth/authorization.ts`; other server modules can only obtain authorized contexts through the exported `get*Context` functions.
- RLS enabled everywhere; Data API roles denied; only `service_role` granted; no policy bypass comments/claims.

## Checks run and exact results

1. **Migration / local PostgreSQL validation** (isolated temp cluster on `127.0.0.1:55432`, temp `/tmp/opencode/pgtest-data`, no user data):
   - Applied final migration cleanly after resetting only temp public schema: success.
   - `/tmp/opencode/test_schema.sql`: **ALL DB TESTS PASSED** — verified role-specific composite FKs, immutable profile role, duplicate-request prevention, review consistency, rejected request retained, event checks (dates, deadline, team range, venue required/blank venue for non-online, online null venue, non-club owner), event request owner composite FK, pending/unpublished/unapproved registration denial, deadline/capacity denial, duplicate registration, team creator registration/approval/range checks, auto lead, duplicate membership, second lead, closed-team join denial, unregistered member denial, lead demotion/deletion protection, team capacity, cascade team deletion.
   - `/tmp/opencode/verify_security.sql`: **SECURITY CHECKS PASSED** — all 10 tables RLS enabled, zero policies, `anon`/`authenticated` lack schema/table privileges, `service_role` has schema usage and all four DML privileges on every table, all six trigger functions executable only by `service_role` (and owner), zero elevated-privilege functions.
   - `/tmp/opencode/test_service_role.sql`: **SERVICE_ROLE CHECKS PASSED** — full insert workflow as `service_role`, trigger auto-lead works, reads succeed.
   - Direct `SET LOCAL ROLE anon` / `authenticated` selects on `public.profiles`: denied with `permission denied for schema public`.
2. **Type generation:** `npx --yes supabase@3.8.0 gen types typescript --schema public --remote='postgresql://postgres@127.0.0.1:55432/postgres'` against final local schema; formatted with `oxfmt`; `lib/supabase/database.types.ts` matches final migration.
3. **`npx tsc --noEmit`:** passed (exit 0, no output).
4. **`npm run lint`:** passed (exit 0; 1 pre-existing warning in `.agents/skills/clerk-tanstack-patterns/.../__root.tsx`, unrelated to app code).
5. **`npm run build`:** passed (exit 0); Next.js compiled, typechecked, generated 23 pages with Cache Components enabled.
6. **Production smoke (`npm run start -- -p 3111`)**:
   - `/` `/sign-in` `/sign-up` → 200.
   - `/admin`, `/admin/students`, `/admin/clubs`, `/admin/events`, `/student`, `/student/events`, `/student/events/demo-event`, `/student/event-workspace`, `/student/team-space`, `/student/teams/demo-team`, `/club`, `/club/submissions`, `/club/submit-event` → 404 (temporary production gates unchanged).
7. **Development smoke (existing dev server on port 3000):**
   - All admin, student, and club routes loaded 200 with truthful unavailable/not-connected UI markers (unavailable tables/cards, profile unavailable, recent submissions unavailable, team status unavailable, etc.); no fake rows/counts; no server errors logged.
8. **Clerk/runtime grep:** no Clerk references in `app/`, `components/`, `lib/`, `supabase/`, `package.json`, `package-lock.json`, `.gitignore`, or `next.config.ts`; `.clerk/` absent; `proxy.ts` absent; `.env.local` is 0 bytes.
9. **Client bundle secret grep:** `SUPABASE_SECRET_KEY`, `service_role`, and `@supabase` are absent from `.next/static`; only `lib/supabase/server.ts` reads the server env vars.
10. **Review follow-up (encapsulation fix):** made `requireAdmin`, `requireApprovedStudent`, and `requireApprovedClub` private to `lib/auth/authorization.ts` (no external imports reference them), then reran `npx tsc --noEmit` (exit 0), `npm run lint` (exit 0; same pre-existing skill-template warning), and `npm run build` (exit 0; 23 pages). No migration or database tests needed rerunning.

### Remote deployment follow-up (completed 2026-12-24)

- Local Supabase CLI 3.8.0 linked to the Supabase Cloud project `Hack` (`lzzyifvqgbtroxdwxxgw`, production, `eu-west-1`) using the Project Reference supplied by the user.
- Pre-push read-only inspection: remote `public` schema was empty, remote migration history was empty, and remote PostgreSQL was `17.12.0.012` (matching config `major_version` 17). Dry-run listed only `20261224135402_create_hackforge_schema.sql`.
- Applied after explicit user approval with `npx --yes supabase@3.8.0 db push --remote --yes`: exit 0, 1 migration applied, `seeds: []`, `roles: []`.
- Post-push verification: 10 tables, 5 enums, 16 FKs, 29 check constraints, 7 unique constraints, 32 indexes, 6 `SECURITY INVOKER` functions/triggers with empty `search_path` and execute only for `postgres`/`service_role`; RLS enabled on all 10 tables; zero RLS policies; all 10 row counts 0; migration history records version `20261224135402`, name `create_hackforge_schema`, 86 statements; `anon` and `authenticated` have 0 table privileges and 0 function execute privileges; `service_role` can execute all four DML operations on all 10 tables.
- Remote types generated from the applied schema match the local tables/enums/relationships; differences are limited to CLI-generated `__InternalSupabase` `PostgrestVersion: "17.2"` metadata and formatting, so types were not regenerated.
- Remote Cloud differences observed (no migration changes made): `public` schema retains `USAGE` for `PUBLIC` (`=U/pg_database_owner`), so `has_schema_privilege` reports `USAGE` true for `anon`/`authenticated` via inheritance even though their direct schema grants were revoked; table ACLs contain no `PUBLIC`/`anon`/`authenticated` grants and RLS has zero policies, so tables remain inaccessible to them. `service_role` has the explicit DML grants plus Supabase's default `TRUNCATE`, `REFERENCES`, `TRIGGER`, and `MAINTAIN` privileges on all 10 tables.
- Remote `supabase db advisors` and the Supabase CLI local stack were not run.

### Blocked / not run (original local implementation phase)

- At original implementation time no Supabase project was linked and Docker was unavailable; remote deployment and advisors were deferred. The later approved cloud deployment and verification are recorded above.

## Manual test steps

### Current default (no Supabase env, UI-only auth)

1. Run `npm run dev` and open `/admin`, `/admin/students`, `/admin/clubs`, `/admin/events`, `/student`, `/student/events`, `/student/event-workspace`, `/student/team-space`, `/club`, `/club/submissions`, `/club/submit-event`.
2. Confirm every data surface shows the existing truthful unavailable states, with no mock rows, counts, or crashes.
3. Run `npm run build && npm run start`, then open the same routes: confirm 404 due to unchanged temporary production gates, while `/`, `/sign-in`, `/sign-up` remain 200.
4. Confirm no `SUPABASE_SECRET_KEY` appears in client bundles or logs.

### After a trusted auth integration and real Supabase project

1. The production project is already linked and `20261224135402_create_hackforge_schema.sql` is already applied (see remote deployment follow-up). For a fresh environment: add server-only `SUPABASE_URL` and `SUPABASE_SECRET_KEY` to `.env.local` (never commit/print), link a Supabase project, review the migration, then explicitly approve and apply it with `npx supabase db push --remote`; run `npx supabase db advisors` and regenerate types with `npx supabase gen types typescript --schema public --remote > lib/supabase/database.types.ts` if the remote schema differs.
2. Insert real records via trusted server/SQL using a resolved internal `profiles.id` UUID: pending/approved/rejected student and club applications, events + event_requests with `published_at` only for published approved events, registrations, teams/team_members.
3. Admin: approved admin sees accurate rows/filtered counts/statuses/date formatting; non-admin, pending, student, or club gets unavailable/no rows. Verify recent requests merges categories newest-first.
4. Student: approved student sees own profile, only own registrations for approved + published events, correct date/status/format/organizer; pending/rejected student gets unavailable; filters/search are server-side; invalid/unregistered/unpublished event workspace returns `not_found`; non-member team space returns `not_found`; member team space shows real members and emails to members only.
5. Club: approved club sees only its own profile/submissions/counts/up to 3 recent; filters/search do not change counts; pending/rejected club unavailable; other clubs' rows never appear.
6. Security: direct server requests with anon/authenticated publishable key fail against all tables; service-role server reads succeed; pending/rejected/non-owner/non-member paths are denied; verify no secret appears in logs/client bundles.

## Remaining limitations / follow-up work

- **Critical before functionality:** `getCurrentActor()` intentionally returns `null`; all protected role readers therefore return `unavailable` in the running app until a trusted authentication task connects a real verified session to the internal profile UUID and the `get*Context` helpers.
- **Low / optional debugging improvement:** authorization returns `null` for both failed authorization and database errors; database errors are logged, and an internal reason distinction can be added later if needed.
- No registration/approval, event submission/publication, event registration, team creation, team joining, or team-space mutation operations exist yet. The schema/triggers persist and validate their invariants once mutations are implemented with server-side authorization and transactions.
- Event eligibility is free text and must be interpreted/enforced by future server mutations; submission-time date validation and atomic approval/publication remain future work.
- One-application-per-account uniqueness currently prevents resubmission after rejection; future resubmission history requires the documented schema migration.
- Remote production migration is applied and verified; remote `supabase db advisors` remains to be run, and Docker/local Supabase stack was unavailable locally.
