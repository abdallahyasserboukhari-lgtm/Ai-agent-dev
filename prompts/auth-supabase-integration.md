# Prompt: Supabase Auth-Backed Authentication, Authorization, and Review Flow

> Replaces the earlier custom-authentication draft and supersedes `prompts/authentication.md` for authentication. **Supabase Auth is the authentication system.** Clerk, custom password hashing, scrypt authentication, custom sessions, `auth_credentials`, and `auth_sessions` are explicitly out of scope. Keep the existing HackForge UI and the existing server-only app-data access architecture.

## Goal

Connect the existing HackForge sign-in, sign-up, email-verification, password-recovery, application-status, admin, student, and club experiences end to end using **Supabase Auth** for identity, passwords, sessions, email verification, and password recovery:

1. Keep the existing `/sign-in`, `/sign-up`, `/verify-email`, `/forgot-password`, and `/application-pending` UI and field names, wired to real server-side Supabase Auth flows.
2. Preserve the internal `profiles.id` application UUID and add a secure, unique mapping from `profiles` to `auth.users` through `profiles.auth_user_id`.
3. Student and club sign-up creates a real Supabase Auth user (university email for students, representative email for clubs), then atomically creates the application `profiles` row, role-specific profile, and `pending` registration request linked to that Auth user. Email confirmation is required before sign-in.
4. Sign-in uses Supabase Auth password authentication, then routes users from trusted server-side role and approval status in Supabase (`admin` -> `/admin`, approved student -> `/student`, approved club -> `/club`, pending/rejected student or club -> `/application-pending`).
5. Email verification uses the existing `/verify-email` six-digit code UI backed by Supabase Auth email OTP; password recovery uses `/forgot-password` -> Supabase Auth recovery email -> `/auth/confirm` -> `/reset-password`.
6. Pending/rejected applicants see their real persisted status on `/application-pending` and cannot enter approved dashboards.
7. Protected admin, student, and club routes enforce authentication, role, and approval status on the server. All app-data readers and mutations authorize every request on the server.
8. Admins can open real student, club, and event request details and approve/reject requests. Decisions are authorized, persisted once, atomic, and event approval/rejection updates `events.published_at` in the same transaction.
9. Header and dashboard shells show real auth state and working logout controls.

Out of scope: Clerk, custom authentication/password/session tables or hashing, browser-side Supabase app-data access, new RLS policies exposing app tables, public admin registration, event submission, event discovery/registration, team creation/joining, and new team-space features. Event-request review is implemented against the existing schema only; do not insert fake events or other demo data to test it.

## Skills and docs read

- `.agents/skills/supabase/SKILL.md` and relevant references under `.agents/skills/supabase/references/`
- `.agents/skills/supabase-postgres-best-practices/SKILL.md`
- `.agents/skills/frontend-design/SKILL.md`
- Next.js 16 docs in `node_modules/next/dist/docs/`:
  - `app/guides/authentication.md`
  - `app/guides/authentication-with-cache-components.md`
  - `app/guides/forms.md`
  - `app/guides/server-actions.md`
  - `app/guides/data-security.md`
  - `app/api-reference/functions/cookies.md`
  - `app/api-reference/file-conventions/proxy.md`
  - `app/api-reference/file-conventions/route-segment-config/instant.md`
  - `app/guides/redirecting.md`
- Supabase Auth docs and installed SDK types:
  - Next.js SSR client guide (`@supabase/ssr`, `getClaims`, `proxy.ts`, cache headers)
  - Password-based auth, PKCE email confirmation/recovery flows
  - Email templates, redirect URLs, custom SMTP, auth sessions
  - Installed `@supabase/supabase-js` / `@supabase/auth-js` `2.121.0` auth types and methods (`signUp`, `signInWithPassword`, `verifyOtp`, `resend`, `resetPasswordForEmail`, `updateUser`, `signOut`, `getClaims`, `auth.admin.createUser/deleteUser`)

Not used: Clerk skills (`clerk*`), `ai-sdk`, `migrate-ai-sdk-v6-to-v7`. Supabase Auth is the chosen auth system; no Clerk.

## Existing code inspected

- `package.json`: Next `16.5.3`, React `19.3.1`, `@supabase/supabase-js` `2.121.0`, Tailwind `4.3.3`, `lucide-react`; scripts `dev`, `build`, `start`, `lint`; no `typecheck` script; no Clerk dependency; Node `v22.23.4`, npm `10.9.9`.
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`. Cookie/session reads in Server Components must sit behind `<Suspense>` boundaries.
- `supabase/config.jsonc`: local Auth settings currently have `enable_confirmations: false`, Site URL `http://127.0.0.1:3000`, placeholder redirect URL, local Mailpit enabled, OTP length 6.
- `supabase/migrations/20261224135402_create_hackforge_schema.sql`: applied and verified on remote project `lzzyifvqgbtroxdwxxgw`; 10 app tables (`profiles`, `student_profiles`, `club_profiles`, `student_requests`, `club_requests`, `events`, `event_requests`, `event_registrations`, `teams`, `team_members`), enums, triggers, RLS enabled on all tables with zero policies, `anon`/`authenticated` have no app table/function privileges, `service_role` owns server access. Remote app tables currently have zero rows. Do not modify this existing migration.
- `lib/supabase/server.ts`: server-only service-role client (`getSupabaseServerClient`) using `SUPABASE_URL` and `SUPABASE_SECRET_KEY`, with safe error logger; no server-only guarantee for auth cookies yet.
- `lib/supabase/database.types.ts`: generated public schema types (will need regeneration after the new migration).
- `lib/auth/current-user.ts`: `getCurrentActor()` is currently a stub returning `null`.
- `lib/auth/authorization.ts`: existing `getAdminContext()`, `getApprovedStudentContext()`, `getApprovedClubContext()` check roles/approval/role profile and scope readers to the authenticated actor; they call `getCurrentActor()`.
- `lib/admin/requests.ts`, `lib/admin/types.ts`; `lib/student/data.ts`, `lib/student/types.ts`; `lib/club/data.ts`, `lib/club/types.ts`: existing authorized readers.
- Auth screens/forms:
  - `app/sign-in/page.tsx`, `app/sign-up/page.tsx`, `app/verify-email/page.tsx`, `app/forgot-password/page.tsx`, `app/application-pending/page.tsx`
  - `components/auth/sign-in-form.tsx`, `sign-up-form.tsx`, `verify-email-form.tsx`, `forgot-password-form.tsx`, `auth-controls.tsx`, `auth-shell.tsx`
  - Student sign-up fields: `fullName`, `personalEmail`, `password`, `confirmPassword`, `universityName`, `universityEmail`, `fieldOfStudy`, `academicYear`, `technicalSkills`.
  - Club sign-up fields: `clubName`, `universityName`, `clubDescription`, optional `clubWebsite`, disabled `clubLogo` (leave disabled), `representativeFullName`, `representativeEmail`, `password`, `confirmPassword`.
  - `verify-email-form.tsx` is a 6-digit code entry UI with a disabled resend placeholder; `forgot-password-form.tsx` validates email and currently shows an unconnected notice.
- Protected layouts:
  - `app/admin/layout.tsx`, `app/student/layout.tsx`, `app/club/layout.tsx`: temporary `NODE_ENV === "production"` `notFound()` gates.
  - `components/admin/admin-topbar.tsx`, `components/admin/admin-sidebar.tsx`, `components/student/student-sidebar.tsx`, `components/club/club-topbar.tsx`, `components/club/club-sidebar.tsx`: student/club logout buttons are disabled; admin shell has no logout control.
- Admin UI:
  - `app/admin/page.tsx`, `app/admin/students/page.tsx`, `app/admin/clubs/page.tsx`, `app/admin/events/page.tsx`
  - `components/admin/request-table.tsx` exports `DisabledDetailsButton`; all details buttons are disabled; no request detail pages or decision actions exist.
- Shared UI: `components/layout/site-header.tsx` always shows `Log in` / `Sign up`; `components/ui/button.tsx`; `app/globals.css` design tokens.
- `.env.local` exists but is currently empty (0 bytes). Do not print or commit its future contents.

## Decisions and assumptions

1. **Identity provider:** Supabase Auth (GoTrue) handles sign-up, passwords, email confirmation, sessions, token refresh, sign-out, and password recovery. Do not add custom password hashing, custom session tokens/cookies, `auth_credentials`, or `auth_sessions`. Do not add Clerk.
2. **New dependency:** Add only the official `@supabase/ssr` (`0.12.7`, compatible with installed `@supabase/supabase-js` `2.121.0`) for cookie-based SSR Auth sessions. Do not add a second auth library.
3. **No browser Supabase client:** All Supabase calls remain on the server (Server Components, Server Actions, Route Handlers, Proxy). The SSR publishable-key client is used only for Auth methods (`getClaims`, `signUp`, `signInWithPassword`, `verifyOtp`, `resend`, `resetPasswordForEmail`, `updateUser`, `signOut`). **Never call `.from()` app tables with the publishable-key client.** All app data access and writes continue through the server-only service-role client (`getSupabaseServerClient()`), which now also calls Auth Admin APIs for safe cleanup/admin provisioning.
4. **Identity mapping:** `profiles.auth_user_id uuid NOT NULL UNIQUE` references `auth.users(id) ON DELETE RESTRICT`. `profiles.id` remains the internal application UUID used by all existing FKs, readers, and actions. `getCurrentActor()` resolves `auth.users.id` (`claims.sub`) to `profiles.id` through `auth_user_id`; never trust user-supplied IDs, roles, or metadata.
5. **Env variable names:** Keep `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (server-only). Add `SUPABASE_PUBLISHABLE_KEY` for the public/publishable (anon) key used only by the server-side SSR Auth client. No `NEXT_PUBLIC_` variables are needed because no browser Supabase client is added. Never expose `SUPABASE_SECRET_KEY` to client code, logs, or responses.
6. **Login identifier:** Student login email = normalized `universityEmail`; club login email = normalized `representativeEmail`. `personalEmail` is stored in `student_profiles` only and is not a login identifier. All auth emails are trimmed/lowercased by server validation; Supabase Auth enforces unique login emails.
7. **Sign-up + verification flow:** Supabase Auth `signUp` with **Confirm email enabled** creates the Auth user but no session. After `signUp`, a trusted server-only RPC atomically creates `profiles` + role profile + pending request linked to `auth_user_id`. The user is redirected to `/verify-email`, receives Supabase's 6-digit email OTP, and verifies via `verifyOtp({ email, token, type: "email" })`, which creates the Supabase Auth session. Only then does the user reach `/application-pending` (or their real status destination). Do not create an authenticated session before email verification.
8. **Email template requirement:** Because the existing `/verify-email` UI collects a 6-digit code, the hosted "Confirm signup" email template must include `{{ .Token }}` (not only a confirmation link). Required hosted dashboard/SMTP configuration is documented below. Password recovery uses a recovery link to `/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`.
9. **Password recovery:** `/forgot-password` calls `resetPasswordForEmail`; the email link lands on `/auth/confirm`, which verifies `token_hash`/`recovery` via `verifyOtp` and redirects to `/reset-password`. `/reset-password` is accessible only with a valid Supabase Auth recovery session and calls `updateUser({ password })`. After a successful password change, sign out locally and redirect to `/sign-in?reset=success`.
10. **Remember me:** Existing checkbox is preserved. Checked => persistent Supabase auth cookies (30 days); unchecked => browser-session auth cookies (no `maxAge`/`expires`). This is only cookie-persistence policy in the SSR cookie adapter; Supabase Auth still owns session tokens, refresh, and revocation. Cookie deletions (`maxAge: 0`) must remain deletions. Never use this preference for authorization.
11. **Auth cookies:** SSR Auth cookies are `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production. No auth tokens in localStorage/sessionStorage or browser-readable code.
12. **Session verification:** `getCurrentActor()` and all guards use `supabase.auth.getClaims()` (verified JWT claims), never trust `getSession()` for authorization. `proxy.ts` refreshes sessions with `getClaims()` and forwards refreshed cookies/cache headers; it makes no final role/approval authorization decision.
13. **Destinations and guards:** Login/verification redirects use trusted DB role/approval state:
    - admin -> `/admin`
    - approved student -> `/student`
    - approved club -> `/club`
    - pending/rejected student or club -> `/application-pending`
    - signed-out protected route -> `/sign-in`
    - wrong role on another role's dashboard -> 404 (`notFound()`), no shell/data
    - authenticated user with incomplete/missing app profile mapping -> treat as no app access (no dashboard; redirect `/sign-in` or fail safely after sign-out on auth flow), never grant access.
    - `/application-pending`: requires valid session; admin -> `/admin`; approved student/club -> their dashboard; pending/rejected -> status view; signed-out/incomplete -> `/sign-in`.
14. **Admin provisioning:** No public admin registration. Add a local/server-only script that uses the service-role Auth Admin API (`auth.admin.createUser` with `email_confirm: true`) plus a service-role-only RPC to create the admin `profiles` row (`role = 'admin'`, `auth_user_id`). Interactive credential input; never accept credentials via committed files, URL query strings, browser forms, or logs. Script must refuse duplicates and never print passwords/secrets.
15. **Admin review:** Full detail + approve/reject remains in scope for student, club, and event requests. Review RPCs lock the request, allow only `pending` -> `approved`/`rejected`, verify `p_admin_id` is an admin profile inside the function, set `reviewed_at`/`reviewed_by`, and for event requests atomically update `events.published_at` (approve => set; reject => clear) with `events.updated_at`. Already-reviewed requests cannot be changed.
16. **Email config is documented, not silently assumed:** Do not run `supabase config push`, Management API calls, or remote migration/config changes without explicit user approval. Show the new migration SQL before applying it remotely.
17. **Remote data:** Remote app tables currently have zero rows; do not insert fake/demo/seed data. Do not run `db reset`, destructive DB commands, or delete remote data. Do not edit the already-applied migration.
18. **Event scope:** Only admin event-request review is implemented. Event submission and student event/team mutations remain out of scope and must not be faked.

## Required Supabase configuration (document in repo README/prompt or final notes; apply only with approval)

Document exact setup steps for local and hosted environments without committing secrets:

1. **Env (private `.env.local`, never print values):**
   - `SUPABASE_URL` — project URL (e.g. `https://<project-ref>.supabase.co`).
   - `SUPABASE_PUBLISHABLE_KEY` — publishable/anon key used only by the server-side SSR Auth client.
   - `SUPABASE_SECRET_KEY` — server-only service_role secret key; used by service-role DB client, Auth Admin cleanup, and admin provisioning script.
2. **Hosted Supabase Dashboard (project `lzzyifvqgbtroxdwxxgw` or deployed project):**
   - Auth > Providers > Email: enabled; **Confirm email ON** (unconfirmed users cannot sign in).
   - Auth > URL Configuration: Site URL = app origin (`http://localhost:3000` for local; production URL for deployed app). Add redirect URLs for each environment as needed: `<origin>/auth/confirm`, `<origin>/reset-password` (and `<origin>/verify-email` if links are used). Keep exact origin/path; no wildcard beyond intentional preview domains.
   - Auth > Email Templates > Confirm signup: include `{{ .Token }}` (6-digit OTP) and instructions to enter it on `/verify-email`; e.g. subject `Your HackForge verification code`; body shows `{{ .Token }}`. Do not rely on a confirmation link for sign-up because the existing UI accepts the code.
   - Auth > Email Templates > Reset password: link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password` (label `Reset password`). Do not let email link prefetch/scanning consume a one-time token; OTP/token-hash flow is intended.
   - Auth > SMTP: configure a custom SMTP provider (host/port/user/password/sender) for reliable delivery and production use. Supabase's built-in SMTP is best-effort/rate-limited (2 emails/hour by default). Note: on free projects created on/after June 3, 2026, editing email templates while using built-in SMTP is restricted (`entitlement_required`); custom SMTP (or Send Email hook/paid plan) is required to configure the templates above. Keep SMTP credentials only in Supabase/local env, never in git.
   - Auth > Sessions (recommended): configure session timebox/inactivity appropriate for the product; document chosen values. Do not rely on client-side hiding for access.
3. **Local Supabase (`supabase/config.jsonc` + `supabase/templates/`):**
   - Set local `auth.site_url` to `http://localhost:3000`, add local redirect URLs (`http://localhost:3000/auth/confirm`, `http://localhost:3000/reset-password`), set `auth.email.enable_confirmations` to `true`, keep `otp_length: 6`, and configure local confirmation/recovery template files via `auth.email.template` (`content_path` under `supabase/templates/`). Templates must match the hosted requirements above (`{{ .Token }}` for confirmation; `token_hash` recovery link). Local Mailpit at `http://127.0.0.1:54324` captures OTP/recovery emails for tests. Do not run `supabase config push` or reset local/remote data.
4. **No secrets in repo:** `.env.local` stays gitignored; never echo or log keys/passwords/tokens/SMTP credentials. If credentials are unavailable for runtime verification, pause and ask the user to configure `.env.local` privately rather than inventing values.

## Additional security requirements

1. **Sign-up consistency**: Supabase Auth user creation and application-profile creation are separate operations, not one database transaction. If the application RPC fails after Auth user creation, perform safe compensating cleanup of only the newly created Auth user. Never delete an existing account. The sign-up Server Action must attempt cleanup on RPC failure and report the result truthfully.

2. **Duplicate email handling**: Handle existing Auth users and Supabase's email-enumeration protection correctly. Never create application profiles or requests for a nonexistent or synthetic Auth user. Return safe, non-enumerating responses — for example, a generic `An account with this email already exists.` or `Invalid email or password.` without exposing whether the email is registered in Supabase Auth or the application database.

3. **Admin authorization**: Every admin action must verify the authenticated actor through trusted server-side identity resolution (`getAdminContext()` / `getCurrentActor()` → `profiles.id` → `auth_user_id` → `auth.users(id)`) before calling service-role RPCs. Never trust a caller-supplied admin ID, actor ID, or decision UUID. Keep review operations atomic: a request can transition from `pending` to `approved` or `rejected` only once; already-reviewed requests must be rejected with a truthful error, never silently changed.

4. **Redirect security**: Validate all return URLs and the `next` parameter against allowed internal paths (e.g., `/sign-in`, `/sign-up`, `/`, `/admin`, `/student`, `/club`, `/application-pending`). Reject any URL that does not match an allowed pattern. Prevent open redirects by ensuring `next` points to the app origin only; never redirect to arbitrary external URLs from auth actions.

5. **Testing**: Include tests for the following scenarios:
   - Duplicate registration: submitting the same email twice should be rejected cleanly; the first request persists, the second fails.
   - Failed profile creation and cleanup: if the application RPC fails after Auth user creation, the Auth user should be cleaned up via `auth.admin.deleteUser` and the session aborted; no orphan Auth users should be left.
   - Unverified users: a student or club whose email is not confirmed cannot sign in; the sign-in action must return a clear error (for example, `Email not confirmed.`) and not create a session.
   - Expired sessions: signing in with a valid session then waiting for expiration should result in a signed-out state; the proxy must refresh sessions with `getClaims()`.
   - Wrong roles: a student trying `/admin`, a club trying `/student`, an admin trying `/club` should be redirected to `/sign-in` or get `notFound()`.
   - Pending/rejected users: pending or rejected students/clubs opening `/student` or `/club` should be redirected to `/application-pending` showing their real status; rejected users should see a rejected status page, not pending wording.
   - Unauthorized admin actions: a non-admin user calling admin review actions should receive an authorization error; the action must not proceed.
   - Repeated review attempts: attempting to approve/reject an already-reviewed request should fail atomically with a truthful error; the request status must remain unchanged.

Do not implement any of these tests yet. These requirements are documented for the implementation phase and for the manual test steps section after approval.
