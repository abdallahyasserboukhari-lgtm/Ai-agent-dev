# Prompt: Clerk Authentication

## Goal

Add Clerk authentication to HackForge as the authentication foundation for the product:

- Install and configure the current `@clerk/nextjs` SDK for Next.js 16 App Router.
- Wrap the app in `ClerkProvider` and add the root `proxy.ts` with `clerkMiddleware()`.
- Add dedicated sign-in and sign-up pages using Clerk's prebuilt components.
- Replace the disabled "Login / Sign Up" header control with real Clerk auth controls, and enable the landing-page sign-up actions.
- Protect `/admin` and all nested admin routes with a server-side Clerk session check and an admin role check.
- Remove the temporary production-only 404 gate in `app/admin/layout.tsx`.

This prompt does not implement student or club registration, Supabase profiles, role dashboards beyond the existing admin dashboard shell, events, teams, or AI features. Those have separate prompts.

## Skills read

- `.agents/skills/clerk/SKILL.md` (router)
- `.agents/skills/clerk-setup/SKILL.md`
- `.agents/skills/clerk-nextjs-patterns/SKILL.md` and references:
  - `references/middleware-strategies.md`
  - `references/server-vs-client.md`
  - `references/server-actions.md`
  - `references/api-routes.md`
  - `references/caching-auth.md`
- `.agents/skills/clerk-custom-ui/SKILL.md`
- `.agents/skills/frontend-design/SKILL.md` (auth page and header visual consistency)
- Clerk docs via WebFetch:
  - Next.js quickstart (`manual=1`)
  - Rendering modes / Cache Components
  - `<SignIn />`, `<SignInButton />` reference
  - Appearance `variables`
  - Protect content and `auth()` reference
- Next.js docs in `node_modules/next/dist/docs/`:
  - `app/api-reference/file-conventions/proxy.md`
  - `app/api-reference/file-conventions/loading.md`
  - `app/guides/authentication-with-cache-components.md`

Not used: `supabase`, `supabase-postgres-best-practices`, `ai-sdk`, `migrate-ai-sdk-v6-to-v7`.

## Existing code inspected

- `package.json`: Next.js `16.5.3`, React `19.3.1`, Tailwind CSS `4.3.3`, `lucide-react`. Scripts: `dev`, `build`, `start`, `lint`. No `@clerk/*` dependency, no `typecheck` script.
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`. Because Cache Components is enabled, all auth reads (`auth()`, `currentUser()`, server `<Show>`, `<SignIn />`, `<SignUp />`) must sit behind `<Suspense>` / `loading.tsx`.
- `app/layout.tsx`: root layout with `<html>` and `<body>`, Inter + Barlow Semi Condensed fonts, metadata. No `ClerkProvider`.
- No `proxy.ts`, no `sign-in` or `sign-up` routes, no auth helpers, no `.clerk` project link, and no Clerk MCP tools connected in this environment. Clerk skills are already installed under `.agents/skills`, `.claude/skills`, and `.continue/skills`.
- `components/layout/site-header.tsx`: Server Component header. Desktop and mobile show a disabled outline "Login / Sign Up" button. Primary nav items are plain text.
- `components/ui/button.tsx`: shared button with variants `primary`, `secondary`, `outline`; renders a `<button>` without forwarded button props, or a `Link` when `href` is provided. It does not accept `onClick` or arbitrary button attributes yet.
- `components/landing/hero.tsx`: "Explore Events" and "Join HackForge" are disabled.
- `components/landing/cta-banner.tsx`: "Get Started" is disabled.
- `components/brand/logo.tsx`: `LogoMark` and `LogoLockup` (red HF mark + white "HackForge" wordmark).
- `app/globals.css`: design tokens: `near-black`, `dark-burgundy`, `crimson-red`, `warm-off-white`, `pure-white`, `muted-gray`, `cobalt-accent`, `status-open`, `panel`, `sidebar`, `table-head`; fonts `font-sans` (Inter) and `font-display` (Barlow Semi Condensed).
- `app/admin/layout.tsx`: dev renders the admin shell, production calls `notFound()`. Comment says this is temporary until Clerk authentication and the server-side admin role check are implemented in `prompts/authentication.md`.
- `app/admin/page.tsx`, `app/admin/students/page.tsx`, `app/admin/clubs/page.tsx`, `app/admin/events/page.tsx`: admin pages that read from `lib/admin/requests.ts`. All reads currently return the "unavailable" state until Supabase is connected.
- `components/admin/admin-topbar.tsx`: currently renders a static `ADMIN` badge. The admin prompt notes this badge must reflect the server-resolved role.
- `components/admin/admin-sidebar.tsx`: active state from `usePathname`; no auth logic.
- `lib/admin/requests.ts`, `lib/admin/types.ts`: no mock data; no changes needed for auth except that admin pages must check auth before calling them.
- `prompts/admin-dashboard.md` and `prompts/landing-page-ui.md`: prior UI conventions, disabled action decisions, and the reference to `prompts/authentication.md`.

## Decisions and assumptions

Proposed defaults for approval (also listed as open questions at the end):

1. **Clerk setup path:** Clerk MCP tools are not available in this environment, so use the Clerk CLI. On approval, run `npx -y clerk@latest init` from the project root. It detects Next.js and npm, installs `@clerk/nextjs`, configures the app, and (if signed out) provisions claimable development keys. If it cannot provision keys or reports remaining steps, pause and ask for existing Clerk keys/app ID instead of creating a duplicate app. Never overwrite existing keys. If an existing Clerk application is to be used, use `npx -y clerk@latest link --app <application_id>` / the keys the user supplies.
2. **Clerk MCP/plugin:** The Clerk skills are already installed. The MCP server is not connected here; use the CLI for setup. Do not install the host-wide Clerk plugin/MCP server unless the user separately asks for it.
3. **Admin role source:** For this auth-only task, use Clerk user `publicMetadata.role === "admin"` as the trusted server-side admin role. It can only be set from the Clerk Dashboard or a trusted server/Backend API call, never from public sign-up or the browser. Read it on the server through the Clerk server SDK for the authenticated `userId`. When Supabase profiles are introduced in the Supabase prompt, switch role resolution to the persisted profile. Do not create a Supabase schema in this task.
4. **Admin access behavior:** Signed-out visitors to `/admin/*` are redirected to `/sign-in`. Signed-in users without the admin role receive `notFound()` (404), matching Clerk's default unauthorized behavior and keeping the admin console hidden. This replaces the old production-only 404 gate in `app/admin/layout.tsx`.
5. **Sign-up flow scope:** Use Clerk's prebuilt `<SignIn />` and `<SignUp />` components on dedicated routes. Do not build custom sign-in/sign-up hooks, role-selection forms, student registration, or club registration in this task. Public sign-up must never grant the admin role. Role selection and student/club registration belong in their own prompts.
6. **Sign-in methods:** Keep the Clerk development instance defaults; do not change social connections, phone, username, or password settings in the Dashboard during this task. After the app is claimed, ask the user which methods to enable.
7. **Header actions:** Signed-out desktop header shows two clear actions: outline "Log in" and primary "Sign up". The mobile menu shows the same two actions stacked. Signed-in users see Clerk's `<UserButton />` instead. Use Clerk's `SignInButton`, `SignUpButton`, and `UserButton` with `<Show>`; do not fake auth state in client code.
8. **Landing actions:** Enable "Join HackForge" in the hero and "Get Started" in the CTA banner as links to `/sign-up`. Keep "Explore Events" and event "Register" controls disabled because event routes do not exist yet. Header nav remains plain text for the same reason.
9. **Auth page routes and URLs:** Add `/sign-in/[[...sign-in]]` and `/sign-up/[[...sign-up]]`. Set the official Clerk routing variables `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up` in the local env file if `init` has not already written them. Keep `.env*` untracked and never print secret values.
10. **Cache Components:** Keep `ClerkProvider` (without `dynamic`) inside `<body>`, not around `<html>`. Put `<Suspense>` around every Server Component auth read and around `<Show>` in the server-rendered header. Add `app/admin/loading.tsx` for the gated admin pages. Keep `app/admin/layout.tsx` synchronous and put the server-resolved topbar role inside its own `<Suspense>` boundary, or otherwise avoid an uncached auth read in the layout outside Suspense.
11. **Proxy:** Use Next.js 16's `proxy.ts` (not `middleware.ts`) with bare `clerkMiddleware()` and the matcher from the Clerk quickstart. Keep route protection in each page/server resource; do not use deprecated `createRouteMatcher` and do not make the proxy the only auth boundary.
12. **Styling:** Match the existing HackForge dark design tokens and Inter/Barlow typography. Do not introduce a new palette and do not hardcode hex values in components. Centralize Clerk appearance overrides so sign-in, sign-up, and user controls share the same theme.

## Visual interpretation for auth UI

- **Overall:** Existing near-black background, warm-off-white text, crimson-red accents, subtle `pure-white/10` borders. Keep the auth pages quiet and focused; no marketing sections, fake stats, or decorative noise.
- **Header auth controls (1280px):** Keep the existing 80px header, logo left, nav right. Add a compact outline pill "Log in" and a primary crimson pill "Sign up" next to the nav; size around `h-9`/`h-10` with existing rounded-full button shape. Signed-in state shows `<UserButton />` in the same right-side slot without shifting the nav. Use a small, unobtrusive fallback (e.g., a fixed-size empty pill) inside `<Suspense>` so the header does not jump.
- **Header mobile (375px):** The existing menu button opens the dropdown. Put both auth actions full-width inside the dropdown, stacked with the same visual hierarchy; signed-in state shows `<UserButton />` inside the dropdown. Nothing overflows the viewport.
- **Sign-in / sign-up pages:** Full-height dark page with a centered column (max-width around 400px, 24px horizontal padding). Show the HackForge `LogoLockup` at the top, linked back to `/` (accessible name), then Clerk's prebuilt card. Page should remain usable at 375px and not overflow horizontally. Use a single `<h1>` per page if the page shell provides a heading; otherwise let Clerk's component own the heading and avoid duplicate headings.
- **Clerk appearance:** Use dark surfaces matching existing tokens: background `near-black`/`panel`, primary `crimson-red`, primary foreground `pure-white`, foreground `near-black`/`warm-off-white` as appropriate, muted `panel`/`dark-burgundy`, border `pure-white/10` equivalent, focus ring `pure-white`, radius matching `--radius-lg` (12px), body font Inter. Use CSS variables from `app/globals.css` if they render correctly with Clerk, or centralize exact token values in one config module if Clerk requires direct color values. Do not scatter colors across components.
- **Loading/error states:** Admin loading state uses the existing dark admin surface and muted text; auth loading fallbacks reserve space and avoid layout shift. Errors from Clerk components remain Clerk's accessible defaults.

## Files likely to change

- `package.json`, `package-lock.json`: add `@clerk/nextjs` (through `clerk init` / npm). Keep existing Next/React/Tailwind versions.
- `proxy.ts` (new): `clerkMiddleware()` plus matcher (including `/__clerk/(.*)`).
- `app/layout.tsx`: wrap `{children}` with `<ClerkProvider>` inside `<body>`, pass centralized appearance, keep fonts and metadata.
- `lib/clerk-appearance.ts` (new): shared Clerk appearance/variables derived from existing tokens.
- `app/sign-in/[[...sign-in]]/page.tsx` (new): Suspense-wrapped `<SignIn />` in branded auth shell.
- `app/sign-up/[[...sign-up]]/page.tsx` (new): Suspense-wrapped `<SignUp />` in branded auth shell.
- `components/auth/auth-shell.tsx` (new, if helpful): centered dark auth layout + linked `LogoLockup`.
- `components/layout/site-header.tsx`: real Clerk auth controls with Suspense + `Show`; desktop and mobile variants.
- `components/ui/button.tsx`: only if needed to support Clerk button children/props; keep existing API compatible.
- `components/landing/hero.tsx`: link "Join HackForge" to `/sign-up`; leave "Explore Events" disabled.
- `components/landing/cta-banner.tsx`: link "Get Started" to `/sign-up`.
- `lib/auth.ts` (new): server-only `requireAdmin()` / current-role helper using Clerk server APIs and trusted metadata.
- `app/admin/layout.tsx`: remove `NODE_ENV` 404 gate; keep layout synchronous; wrap admin topbar role read in Suspense.
- `components/admin/admin-topbar.tsx`: display the server-resolved role (`ADMIN`) from the authenticated admin profile; no client-provided role.
- `app/admin/page.tsx`, `app/admin/students/page.tsx`, `app/admin/clubs/page.tsx`, `app/admin/events/page.tsx`: call `requireAdmin()` at the top before any data reads.
- `app/admin/loading.tsx` (new): lightweight admin loading fallback; add nested `loading.tsx` files only if `next build` requires them under Cache Components.
- `.env.local` (gitignored): Clerk keys written by `clerk init`, plus public Clerk sign-in/sign-up URL variables if needed. Never commit or print values.

No changes to `next.config.ts` unless strictly required by Clerk compatibility and approved; no changes to `lib/admin/*`, `components/admin/admin-sidebar.tsx`, `app/design-system/`, or Supabase files. `clerk init` may touch additional files; review its diff and reconcile it with this list.

## Implementation requirements

1. Run `npx -y clerk@latest init` only after approval. Inspect its generated changes. If it installs `@clerk/nextjs`, use the current SDK patterns (`Show`, async `auth()`); do not mix Core 2 patterns. Run `npx -y clerk@latest doctor` to verify setup.
2. `proxy.ts` exports `clerkMiddleware()` with the quickstart matcher:
   - the main negative matcher for `_next`/static files,
   - `'/(api|trpc)(.*)'`,
   - `'/__clerk/(.*)'`.
   Do not add route-matching authorization logic to the proxy.
3. `app/layout.tsx` keeps `<html>` outside `ClerkProvider`, places `<ClerkProvider>` inside `<body>` wrapping `{children}`, and does not set `dynamic` on the root provider.
4. Auth routes:
   - `/sign-in/[[...sign-in]]/page.tsx` renders `<Suspense><SignIn ... /></Suspense>`.
   - `/sign-up/[[...sign-up]]/page.tsx` renders `<Suspense><SignUp ... /></Suspense>`.
   - Pass explicit sign-up/sign-in URLs or rely on the official env vars so links stay inside HackForge.
   - Wrap both pages in the shared auth shell with responsive centered layout and logo link home.
5. Header:
   - Use `<Show when="signed-out">` and `<Show when="signed-in">`; wrap the auth controls in `<Suspense>` as required by Cache Components.
   - Signed-out shows working Log in and Sign up controls that navigate to the dedicated routes (or Clerk's redirect mode). Signed-in shows `<UserButton />`.
   - Controls have visible focus, accessible names, and work in both desktop and mobile menus.
   - No client-side role checks or hidden admin links.
6. Admin protection:
   - `lib/auth.ts` must only use server-side Clerk APIs (`@clerk/nextjs/server`).
   - `requireAdmin()`: authenticate/redirect signed-out users with `auth.protect()` (or equivalent), resolve the Clerk user's trusted `publicMetadata.role` server-side, return the admin identity when role is exactly `"admin"`, and call `notFound()` for authenticated non-admins. Fail closed on Clerk API errors (log only a safe error status/name, never tokens/emails/secrets; do not render admin content).
   - Memoize per request with React `cache()` if useful to avoid duplicate Clerk lookups between page and topbar.
   - Call `requireAdmin()` at the top of `app/admin/page.tsx`, `app/admin/students/page.tsx`, `app/admin/clubs/page.tsx`, and `app/admin/events/page.tsx` before reading data. Keep each page's check self-contained; a layout check is never the only check.
   - `app/admin/layout.tsx` no longer calls `notFound()` based on `NODE_ENV`. Do not leave the old production block in place.
   - `AdminTopbar` displays the server-resolved role text rather than a browser-supplied value. Keep the existing `ADMIN` label appearance.
7. Enable landing links: Hero "Join HackForge" and CTA "Get Started" go to `/sign-up` using `Button` / `Link`. Do not enable dead event links.
8. Preserve existing design tokens and components; no hardcoded hex in components. Use `lucide-react` where an icon is needed.
9. Keep `cacheComponents: true` working: verify `npm run build` succeeds; add Suspense/loading boundaries where the build reports missing request boundaries.
10. Do not introduce Supabase, webhooks, additional auth providers, or extra dependencies without approval. If `clerk init` adds only `@clerk/nextjs`, okay.

## Security requirements

- All `/admin` pages and any admin server action/route handler must enforce authentication and the admin role on the server. UI hiding is never protection.
- Never trust a browser-supplied role, user ID, approval status, or metadata. Admin role comes from the verified Clerk user record read on the server.
- Public sign-up cannot choose or grant the admin role. Do not create a public admin-signup route or admin role selector.
- Never expose `CLERK_SECRET_KEY` or any secret to client code; only `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is public. Never log tokens, emails, or metadata dumps.
- Do not read, print, or commit `.env.local` secrets. Do not overwrite working Clerk keys or create a duplicate Clerk application.
- `proxy.ts` runs `clerkMiddleware()` but is not the authorization boundary; each protected page/resource checks its own auth.
- Signed-out `/admin/*` returns no admin data and redirects to sign-in; signed-in non-admins get 404 and no admin data. Confirm no admin requests run before the check.
- Do not add unchecked `auth()` calls inside `'use cache'`; pass userId as a cache key if caching is added later.
- Do not add fake users, fake roles, or fake admin records to make the UI look populated.

## Acceptance criteria

1. `@clerk/nextjs` is installed and configured; `ClerkProvider` wraps the app inside `<body>`; `proxy.ts` exists with bare `clerkMiddleware()` and the required matcher.
2. `/sign-in` and `/sign-up` render Clerk's prebuilt UI in a responsive HackForge-styled shell and are wrapped in `<Suspense>`.
3. Landing header at 1280px and 375px shows working Log in and Sign up actions when signed out and `<UserButton />` when signed in. No disabled Login / Sign Up remains.
4. "Join HackForge" in the hero and "Get Started" in the CTA banner navigate to `/sign-up`. "Explore Events" and event Register remain disabled.
5. Signed-out requests to `/admin`, `/admin/students`, `/admin/clubs`, `/admin/events` redirect to `/sign-in` and expose no admin table data.
6. A signed-in user without `publicMetadata.role = "admin"` receives 404 on all `/admin/*` routes and cannot see the admin shell or data.
7. A signed-in user with `publicMetadata.role = "admin"` can open all `/admin/*` pages; the topbar role is resolved on the server and shows `ADMIN`; existing "Requests unavailable" states still render because Supabase is not connected.
8. Signing out returns the header to Log in / Sign up and blocks admin access again.
9. `/` and `/design-system` continue to render without regression; no dead links are introduced.
10. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass; `npx -y clerk@latest doctor` reports a healthy setup.
11. No secret keys are present in client code, logs, or committed files. No production `NODE_ENV` 404 workaround remains.

## Checks to run

From the project root (npm project; `typecheck` script does not exist):

1. `npx -y clerk@latest doctor`
2. `npx tsc --noEmit`
3. `npm run lint`
4. `npm run build`
5. `npm run dev` (and later `npm run build && npm run start` for production) with browser checks at 1280px and 375px.
6. Check server responses for `/admin*` as signed-out and as a signed-in non-admin (e.g. `curl -i` / `curl -s`), confirming no admin content leaks.
7. Report exact command output. Do not claim a check passed unless it was run.

## Manual test steps (after implementation)

**Setup (only after approval):**

1. Run `npx -y clerk@latest init` from the project root and follow any printed claim/remaining-step instructions. Do not print keys.
2. Run `npx -y clerk@latest doctor` and confirm no blocking issues.
3. Run `npm run dev` and open `http://localhost:3000` at 1280px and 375px.

**Signed-out checks (use a browser with no Clerk session):**

1. Confirm header shows "Log in" and "Sign up" at 1280px; at 375px open the menu and confirm both actions appear.
2. Confirm "Join HackForge" and "Get Started" navigate to `/sign-up`; "Explore Events" and event Register remain disabled.
3. Open `/sign-in` and `/sign-up` directly; confirm styled Clerk UI renders and fits 375px without horizontal scroll.
4. Open `/admin`, `/admin/students`, `/admin/clubs`, `/admin/events` directly; confirm redirect to `/sign-in` and no admin tables/records appear.

**Account creation and normal user:**

5. Create a test user from `/sign-up` (or sign in on `/sign-in`). If using a Clerk test email, verification code `424242` may apply; report any created test user.
6. Confirm header now shows `<UserButton />` on desktop and mobile, and clicking it offers account management/sign out.
7. While signed in as this normal user (no admin metadata), open all four `/admin` routes directly; confirm 404 and no admin data. Confirm a forged browser URL/role cannot bypass the server check.
8. Sign out via `<UserButton />`; confirm header returns to Log in / Sign up and `/admin` redirects to `/sign-in` again.

**Admin user (only an authorized test account):**

9. In the Clerk Dashboard, set the test admin user's Public metadata to `{"role":"admin"}` (or use a trusted Clerk Backend API/CLI operation; never expose admin credentials to browser code). Sign in as that user.
10. Open `/admin`; confirm the admin shell renders, topbar shows `ADMIN` from the server, and "Requests unavailable"/"The database is not connected." still appears. Check `/admin/students`, `/admin/clubs`, `/admin/events` and the status filter URLs.
11. Open `/admin` as a signed-out visitor and as the non-admin user again; confirm access is denied in both cases.
12. Verify `/design-system` is unchanged and the landing page still has exactly one `<h1>` per page.

**Production check:**

13. Run `npm run build && npm run start`, open the production URL, and repeat signed-out, non-admin, and admin checks. Confirm the old unconditional production 404 is gone only for authenticated admins and that non-admins still cannot access `/admin/*`.

## Open questions for approval

1. **Admin role source:** Use Clerk `publicMetadata.role = "admin"` as the temporary trusted admin check (recommended until Supabase profiles exist), or use a server-only `ADMIN_CLERK_USER_IDS` env allowlist, or stop before admin protection and wait for Supabase?
2. **Clerk setup checklist:** Do you approve running `npx -y clerk@latest init` (which may provision claimable development keys if you are not signed in), keeping the existing Clerk skills, and using the CLI instead of installing the host-wide Clerk MCP/plugin? If you already have a Clerk application, provide its app ID/keys instead so no duplicate app is created.
3. **Sign-in methods:** Keep Clerk development defaults for this task (recommended; configure email/phone/username/social methods after the app is claimed), or specify methods now?
4. **Sign-up scope:** Prebuilt Clerk sign-up only in this task, with student/club registration and role selection in their own prompts (recommended)?
5. **Landing actions:** Enable Hero "Join HackForge" and CTA "Get Started" as `/sign-up` links while keeping event actions disabled (recommended)?
6. **Non-admin response:** Return 404 for signed-in non-admins on `/admin/*` (recommended, matches Clerk `protect()` behavior) or show a 403 message page?

I prepared the implementation prompt at prompts/authentication.md. Is this good to execute?
