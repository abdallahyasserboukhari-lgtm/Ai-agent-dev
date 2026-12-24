# UI-Only Authentication (Clerk Removed)

## Goal

Replace the current Clerk-based authentication integration with normal, UI-only authentication screens so the full interface can be reviewed now and connected to Clerk later.

Implement these six screens/states from the user-supplied reference (image + written requirements):

1. **Sign In** (`/sign-in`)
2. **Sign Up — Student** (`/sign-up`, default account type)
3. **Sign Up — Club** (`/sign-up`, Club account type selected)
4. **Forgot Password** (`/forgot-password`)
5. **Email Verification** (`/verify-email`)
6. **Application Pending Review** (`/application-pending`)

Also remove Clerk from the current runtime/auth flow, remove the fake-looking Clerk auth controls from the header, and keep the admin/student UIs working for visual review without pretending users are authenticated.

**Explicitly out of scope (for this phase):**

- No Clerk provider, middleware/proxy, hooks, components, server calls, or package usage.
- No replacement auth provider.
- No real login, registration, sessions, cookies, localStorage auth state, password recovery, email sending, code verification, admin approval, or backend route handlers/server actions.
- No fake success behavior, fake authenticated header state, or redirects that imply a session was created.
- No Supabase or database work.

**Related prompt:** `prompts/club-dashboard-ui.md` covers the three club dashboard screens (Overview, My Submissions, Submit Event). It remains UI-only with unavailable/empty data states and a temporary production gate. Execute it after/with this prompt if approved.

## Skills read

- `.agents/skills/frontend-design/SKILL.md` — visual direction, hierarchy, restraint, accessibility, and responsive behavior.
- `.agents/skills/clerk/SKILL.md` (consulted previously during the Clerk implementation; used here only to identify what must be removed cleanly).
- Next.js 16 docs in `node_modules/next/dist/docs/`:
  - `app/getting-started/server-and-client-components.md` — server pages + client form components.
  - `app/guides/forms.md` — form structure and HTML validation; no server actions in this phase.
  - `app/getting-started/linking-and-navigating.md` — `Link` navigation and route structure.
  - Prior Cache Components guidance: pages using client state should stay static shells with client components where needed; avoid dynamic request APIs in auth pages.

## Existing code inspected

- `package.json`, `package-lock.json`: `@clerk/nextjs` is installed; scripts are `dev`, `build`, `start`, `lint` (no `typecheck` script).
- `app/layout.tsx`: wraps children in `ClerkProvider` with `clerkAppearance`, sign-in/sign-up URLs, and after-sign-out URL. Fonts are Inter + Barlow Semi Condensed.
- `proxy.ts`: `clerkMiddleware()` with Clerk matcher including `/__clerk/(.*)`.
- `lib/clerk-appearance.ts`: Clerk-only appearance tokens.
- `lib/auth.ts`: Clerk-only `requireAdmin()` using `auth.protect()` + `clerkClient().users.getUser()` and `publicMetadata.role === "admin"`.
- `app/sign-in/[[...sign-in]]/page.tsx`, `app/sign-up/[[...sign-up]]/page.tsx`: Clerk `<SignIn />` / `<SignUp />` pages in `<Suspense>`.
- `components/auth/auth-shell.tsx`: centered dark layout with `LogoLockup` above a 400px column.
- `components/auth/auth-card-fallback.tsx`: Clerk loading skeleton; becomes obsolete.
- `components/layout/site-header.tsx`: Clerk `<Show>`, `SignInButton`, `SignUpButton`, `UserButton`, Suspense fallback, fixed 184px desktop auth slot, mobile menu auth controls.
- `components/admin/admin-topbar.tsx`: takes `role: AdminRole` from `lib/auth.ts` and renders `ADMIN`.
- `app/admin/layout.tsx`: Suspense + async `AdminShell` calling `requireAdmin()`.
- `app/admin/page.tsx`, `app/admin/students/page.tsx`, `app/admin/clubs/page.tsx`, `app/admin/events/page.tsx`: each calls `requireAdmin()` before data reads.
- `app/admin/loading.tsx`: loading fallback added for the Clerk-gated admin shell.
- `app/student/layout.tsx`: existing temporary `NODE_ENV === "production"` → `notFound()` gate; untouched.
- `app/globals.css`: existing tokens `near-black #0b0809`, `dark-burgundy #2d1213`, `crimson-red #e02838`, `warm-off-white #f1f0ea`, `pure-white #fefefe`, `muted-gray #6b6769`, `panel #111111`, `sidebar #121212`, `table-head #1a1a1a`, `status-ongoing #e6b05c`, `status-upcoming #ff8a94`, plus Inter/Barlow fonts, 8px/12px radii, global focus-visible outline and reduced-motion rules.
- `components/ui/button.tsx`: shared landing button with pill radius and `size` (`default`/`md`/`sm`), supports `href` via `Link`; landing-specific shape.
- `components/brand/logo.tsx`: `LogoMark` and `LogoLockup` (red mark + `HackForge` wordmark).
- `components/landing/hero.tsx`, `components/landing/cta-banner.tsx`: already link to `/sign-up`; keep.
- `prompts/authentication.md`: previous Clerk implementation prompt; historical only.
- `prompts/club-dashboard-ui.md`: club dashboard follow-up prompt; shares the dark surface token and temporary production gate.

## Decisions / assumptions

1. **Remove Clerk runtime integration only; keep the package installed but unused.** Remove all `@clerk/nextjs` imports, providers, middleware/proxy, hooks, components, and server calls. Delete `proxy.ts`, `lib/clerk-appearance.ts`, `lib/auth.ts`, and `components/auth/auth-card-fallback.tsx`. **Do not uninstall `@clerk/nextjs`** and do not change `package.json`/`package-lock.json` for Clerk; keeping it installed but completely unused makes later re-integration easier. Do not delete or modify `.env.local` or `.clerk/` (gitignored local Clerk keys can remain for the later Clerk integration); they will be unused by the app. Do not print or commit their contents.
2. **Auth routes become normal static pages.** Delete the old catch-all folders `app/sign-in/[[...sign-in]]/` and `app/sign-up/[[...sign-up]]/`, and create `app/sign-in/page.tsx` and `app/sign-up/page.tsx`. Add `app/forgot-password/page.tsx`, `app/verify-email/page.tsx`, and `app/application-pending/page.tsx`. Each page is a Server Component shell with metadata; interactive form pieces are small `"use client"` components under `components/auth/`.
3. **No fake auth state in the header.** Replace Clerk controls with plain `Link`/`Button href` actions: desktop `Log in` (`/sign-in`, outline, `size="sm"`) and `Sign up` (`/sign-up`, primary, `size="sm"`); mobile menu shows the same two actions full-width (`size="md"`). Remove `<Show>`, `SignInButton`, `SignUpButton`, `UserButton`, and auth Suspense fallbacks. There is no signed-in UI state until real auth is integrated.
4. **Forms never pretend to succeed.** Forms use normal HTML controls and native validation attributes (`required`, `type="email"`, `type="url"`, `minLength`, etc.). On valid submit, the client handler prevents default and shows an honest inline notice (`role="status"`), e.g. "Sign in is not connected yet. No session was created.", "Registration is not connected yet. No account was created.", "Password reset is not connected yet. No email was sent.", "Email verification is not connected yet. No code was checked." No redirect, cookie, storage, network request, or fake account state.
5. **Forgot Password shows a real validation error state.** On submit with empty/invalid email, show the reference error state: red input border, alert icon, and "Please enter a valid university email address" (`role="alert"` + `aria-invalid`). On valid format, show the honest not-connected notice instead of claiming a reset link was sent.
6. **Email Verification is a visual UI state.** Six single-character numeric inputs (`inputMode="numeric"`, `autoComplete="one-time-code"`, `maxLength={1}`) with auto-advance and Backspace-to-previous behavior. Resend line shows `Didn't receive the code? Resend in 0:45` (disabled; no timer/email). Copy is generic ("Enter the 6-digit verification code sent to your university email.") — do not fabricate a specific email address. Verify button shows the honest not-connected notice; never claims the code verified.
7. **Application Pending Review is a truthful preview state.** Preserve the reference layout (clock icon in a subtle circular burgundy outline, heading, muted description, inner bordered panel with amber `PENDING ADMIN REVIEW` label and explanatory text, full-width red `Return to Sign In` link, footer `Need help? Contact Support`). Do not claim a real registration was submitted; use truthful future/preview copy (e.g., "Your registration will be reviewed by an administrator once submissions are connected.") and include a small muted `UI preview state` caption. `Contact Support` is plain muted text (no invented email/dead link).
8. **Additional auth state routes are standalone.** `/verify-email` and `/application-pending` are accessible directly for design review; sign-in/sign-up/f-forgot forms do not navigate to them. Forgot Password is linked from Sign In via `Forgot password?`; Sign In ↔ Sign Up links work; logo links home.
9. **Surface token.** Add `--color-surface: #151314` to `app/globals.css` for the dark charcoal auth card and club containers. Leave `--color-panel` (`#111111`) unchanged so admin/student/landing visuals do not shift. Use CSS tokens only in components; no new hardcoded hex values. (This supersedes `--color-club-surface` in `prompts/club-dashboard-ui.md`; update that prompt to use `--color-surface` for consistency.)
10. **Admin after Clerk removal.** Remove `requireAdmin()` calls/imports from all admin pages/layout/topbar and delete `lib/auth.ts`. `AdminTopbar` renders static `ADMIN` (visual label only; no claimed auth). Restore the earlier temporary production-only 404 gate in `app/admin/layout.tsx` (`process.env.NODE_ENV === "production"` → `notFound()`) so `/admin*` is not exposed unauthenticated in production; development still renders the admin shell for UI review. Keep `app/student/layout.tsx` untouched. Remove `app/admin/loading.tsx` unless the build still requires a Suspense/loading boundary (verify with `npm run build`). No production auth claim.
11. **Auth pages use the dashboard button shape.** Use flat rectangular `rounded-md` (8px) controls/buttons matching the Admin/Student dashboards and the reference, not the landing page's pill buttons. Keep landing `Button` component unchanged unless a small shared variant is clearly useful; prefer scoped `components/auth/*` controls.
12. **Academic year options.** Student Academic Year is a select with `Select year` plus `1st Year`, `2nd Year`, `3rd Year`, `4th Year`, `Graduate` (matching mockup example "3rd Year"). Technical Skills is a single full-width text input with placeholder `React, Python, UI Design` and muted helper `Separate skills with commas` (no tag evaluation/backend).
13. **Club Logo upload is visual only.** Dashed bordered upload control with `Upload` icon and text `Upload club logo`; file input is disabled with title `Logo upload is not available yet` (no upload handling, no fake filename). Same honesty approach as the Submit Event banner control.
14. **Account type toggle default & placeholder-only examples.** Sign Up opens with Student selected. Two equal-width buttons with thin outline icons (`UserRound` Student, `UsersRound` Club), `type="button"`, `aria-pressed`, active = dark-burgundy tint background + crimson border/text/icon, inactive = dark bordered. Switching swaps the visible field group without navigation; inactive fields are conditionally unmounted (no hidden required-field validation surprises). **All mockup examples (`Alex Morgan`, `University of Technology`, `3rd Year`, etc.) must be placeholders or unselected placeholder options only — never default values or prefilled input values.** Inputs start empty; selects start on a disabled placeholder option (`Select year`, `Select category`, etc.); Academic Year must not default to `3rd Year`.
15. **Copy/source honesty.** No sample club/student names, emails, counts, or events may be rendered as real data except placeholder text inside inputs and the static illustrative copy explicitly shown in the mockup (and never as success confirmation). No backend routes, server actions, cookies, localStorage, or network calls.

## Visual interpretation & design system

**Aesthetic:** dark editorial, flat, high-contrast, minimal — matching the HackForge Admin Console. No gradients, glassmorphism, glow, drop shadows, decorative blobs, or illustrations.

**Palette (use existing tokens + new `--color-surface`):**

| Role | Token | Value |
| --- | --- | --- |
| Page canvas | `bg-near-black` | `#0b0809` |
| Card/container | `bg-surface` (new) | `#151314` |
| Input fill | `bg-near-black` | `#0b0809` |
| Active tab tint / icon circle | `bg-dark-burgundy` | `#2d1213` |
| Primary CTA, active border/icon, links, error | `text-crimson-red` / `bg-crimson-red` | `#e02838` |
| Headings/primary text | `text-warm-off-white` / `text-pure-white` | `#f1f0ea` / `#fefefe` |
| Secondary/subtitle/labels/placeholders | `text-warm-off-white/60`, `text-warm-off-white/45`, `text-muted-gray` | muted |
| Hairlines | `border-pure-white/10` (controls `border-pure-white/15` on hover) | subtle |
| Pending amber | `text-status-ongoing` / border `status-ongoing/40` | `#e6b05c` |
| Approved rose/burgundy (if needed) | `text-status-upcoming` / `bg-dark-burgundy` | `#ff8a94` |

**Typography:**

- Inter (`font-sans`) throughout auth/cards; no condensed Barlow in the auth card.
- Large centered headings: warm white, bold, ~28–32px, tight tracking (`text-[28px] font-bold tracking-tight sm:text-[30px]`).
- Muted subtitle under heading: 13–14px, `text-warm-off-white/60`, centered.
- Section headings and field labels: small uppercase, muted warm gray, tracked (`text-[10px]`/`text-[11px]` `font-semibold uppercase tracking-[0.12em] text-warm-off-white/55`). Section headings preceded by spacing, no decorative bars.
- Inputs/selects/textareas: 14px, warm off-white text, muted placeholders (`placeholder:text-warm-off-white/35`).
- Buttons: 14px medium/semibold, centered; footer links 13px muted with crimson link text.

**Icons:** `lucide-react` thin outline at `strokeWidth={1.5}` (Eye/EyeOff password toggle, Users/UserRound account type, Upload, ArrowLeft, AlertCircle, Clock, ChevronDown for selects, Check for pending badge if used).

**Card & shell layout:**

- Full-page `min-h-screen bg-near-black`, centered column with responsive page padding (`px-4 py-10 sm:px-6`); no site header/footer on auth pages.
- Single flat card: `w-full rounded-xl border border-pure-white/10 bg-surface`; no shadow. Card header strip with `LogoLockup` linked to `/` (`aria-label="HackForge home"`) top-left, bottom 1px hairline (`border-b border-pure-white/10`), matching Admin topbar style. Body centered heading block, then form.
- Card max widths: Sign In / Forgot Password / Verify Email / Application Pending `max-w-[420px]`; Sign Up `max-w-[600px]` (two-column field grid needs room). Card padding `p-6 sm:p-8`.
- **Sign In (`max-w-[420px]`):** heading `Welcome back`, subtitle `Sign in to your HackForge account.` Fields full-width: `EMAIL ADDRESS` (email, placeholder `student@university.edu`), `PASSWORD` (password, placeholder `••••••••`, show/hide eye button inside right side). Row: Remember me checkbox left (`accent-crimson-red` checkbox, `size-4`), `Forgot password?` crimson link right. Full-width red `Sign In` button. Centered footer: `Don't have an account?` muted + `Create an account` crimson link to `/sign-up`.
- **Sign Up (`max-w-[600px]`):** heading `Create an account`, subtitle `Join HackForge as a student or club.` Account type toggle: 2-column `grid grid-cols-2 gap-3`; buttons `h-11 rounded-md border px-3 text-sm` with icon + label; active dark burgundy bg + crimson border + crimson icon/text; inactive `border-pure-white/10 bg-near-black text-warm-off-white/70`. Student panel: `PERSONAL INFORMATION` grid 2 cols (Full Name / Personal Email / Password / Confirm Password with `••••••••` placeholders, name/email examples per mockup: `Alex Morgan`, `alex.morgan@gmail.com`); `UNIVERSITY INFORMATION` grid 2 cols (University Name `University of Technology`, University Email `amorgan@tech.edu`, Field of Study `Computer Science`, Academic Year select with disabled placeholder `Select year` and options `1st Year`, `2nd Year`, `3rd Year`, `4th Year`, `Graduate` — never prefilled/defaulted); `ADDITIONAL INFORMATION` full-width Technical Skills input (`React, Python, UI Design` placeholder + helper). Club panel: `CLUB INFORMATION` 2-col grid (Club Name `ACM Student Chapter`, University Name `University of Technology`; Club Description textarea spanning one column with placeholder `Official student chapter fostering hackathons and developer events.`; Club Logo optional dashed upload control next to it; full-width Website or Social Link (Optional) URL with `https://acm.tech.edu`); `REPRESENTATIVE INFORMATION` 2-col grid (Representative Full Name `Jordan Chen`, Representative Email `jchen@tech.edu`, Password, Confirm Password). Full-width red `Create Student Account` / `Create Club Account` button. Footer: `Already have an account?` + `Sign in` crimson link to `/sign-in`.
- **Forgot Password (`max-w-[420px]`):** heading `Forgot password?`, subtitle `Enter your email address to receive a password reset link.` Label `EMAIL ADDRESS`, email input placeholder `Enter your registered university email`; invalid state shows crimson border, AlertCircle icon at right, and red error text `Please enter a valid university email address` below (`role="alert"`). Full-width red `Send Reset Link` button. Centered/left muted back link `← Back to Sign in` to `/sign-in`.
- **Email Verification (`max-w-[420px]`):** centered content; heading `Verify your email`, muted subtitle `Enter the 6-digit verification code sent to your university email.` Six equal square inputs (~44×48px, `rounded-md border border-pure-white/15 bg-near-black text-center text-lg`) in a centered row with gap; focus/hover states; optional subtle filled-digit spacing. Muted line `Didn't receive the code? Resend in 0:45` with resend disabled. Full-width red `Verify Code` button. `← Back to Sign In` link.
- **Application Pending (`max-w-[420px]`):** centered clock icon inside a circular dark-burgundy border/tint; heading `Application Pending Review`; muted subtitle/preview note; inner bordered panel `rounded-md border border-pure-white/10 bg-near-black p-4 text-left` with small amber uppercase `PENDING ADMIN REVIEW` and muted body copy; full-width red `Return to Sign In` link/button to `/sign-in`; footer `Need help? Contact Support` with muted styling (no dead link). A small muted `UI preview state — registration is not connected yet.` line keeps the state honest.
- **Responsive:** 375px width — cards fit with 16px page gutters, no horizontal overflow; all 2-column sign-up grids collapse to 1 column on mobile (`grid-cols-1 sm:grid-cols-2` or `md:grid-cols-2`); button rows/links wrap; six code boxes fit within 375px (use `grid-cols-6 gap-2` with `min-w-0`). Sign Up page scrolls vertically as needed; content is never clipped.
- **Accessibility:** one `<h1>` per page (the centered heading); section headings `<h2>` or labelled fieldsets; every input has a visible `<label htmlFor>`; required fields have `required`; optional labels include `(Optional)`; password toggle button has `aria-label` ("Show password"/"Hide password") + `aria-pressed`; account type buttons have `aria-pressed` inside a labelled group; error text uses `role="alert"` and `aria-describedby`; honest notices use `role="status"`/`aria-live="polite"`; visible `:focus-visible` outlines from globals; disabled upload/resend controls have `disabled` + helper `title`; no color-only state differences.

## Files likely to change

**Remove:**

- `proxy.ts`
- `lib/clerk-appearance.ts`
- `lib/auth.ts`
- `components/auth/auth-card-fallback.tsx`
- `app/sign-in/[[...sign-in]]/page.tsx` (and empty folder)
- `app/sign-up/[[...sign-up]]/page.tsx` (and empty folder)
- `app/admin/loading.tsx` (only if no longer required by build)

**Modify:**

- `package.json`, `package-lock.json`: **do not change for Clerk** — keep `@clerk/nextjs` installed but unused per user correction.
- `app/layout.tsx`: remove `ClerkProvider` and `clerkAppearance`; keep fonts, metadata, `<html>`/`<body>` structure.
- `app/globals.css`: add `--color-surface: #151314;`.
- `components/layout/site-header.tsx`: plain `/sign-in` and `/sign-up` actions; remove Clerk imports/Suspense/UserButton.
- `app/admin/layout.tsx`: remove Clerk/Suspense/requireAdmin; restore production-only `notFound()` gate; render sidebar/topbar/main.
- `components/admin/admin-topbar.tsx`: static `ADMIN` badge, no `AdminRole` prop/import.
- `app/admin/page.tsx`, `app/admin/students/page.tsx`, `app/admin/clubs/page.tsx`, `app/admin/events/page.tsx`: remove `requireAdmin()` calls/imports.
- `components/ui/button.tsx`: only touch if strictly needed; keep existing landing/header behavior.
- `prompts/club-dashboard-ui.md`: update token reference `--color-club-surface` → `--color-surface` and note Club Sign Up now lives in this auth prompt.

**Add:**

- `app/sign-in/page.tsx`, `app/sign-up/page.tsx`, `app/forgot-password/page.tsx`, `app/verify-email/page.tsx`, `app/application-pending/page.tsx` (Server Components with metadata; static, no Suspense needed unless build requires).
- `components/auth/auth-shell.tsx` (rewrite/extend): full-screen dark shell + flat card with logo header; width variants.
- `components/auth/auth-form-controls.tsx` (or small field components): shared label/input/select/textarea/helper/error primitives using tokens.
- `components/auth/sign-in-form.tsx`, `sign-up-form.tsx`, `forgot-password-form.tsx`, `verify-email-form.tsx` (Client Components for toggles, account type, code boxes, validation/notices).
- Keep reusable structure so swapping each form for Clerk later is localized to `components/auth/*` + `app/*` pages.

No changes to `app/student/*`, `app/design-system/*`, landing sections other than existing `/sign-up` links, `lib/admin/*`, `next.config.ts`, Supabase files, or unrelated existing work.

## Implementation requirements

1. Remove Clerk runtime integration as described in Decisions 1–2 and 10 (keeping `@clerk/nextjs` installed but unused); ensure `grep -rn "@clerk\|clerk"` across app/components/lib (excluding prompts/docs/env/gitignored `.clerk` and package metadata) finds no runtime references.
2. Build the six auth screens with the exact fields and labels from the user's latest message:
   - Student: Full name, Personal email, University email, Password, Confirm password, University name, Field of study, Academic year, Technical skills.
   - Club: Club name, University name, Club description, Club logo (optional), Website or social media link (optional), Representative full name, Representative email, Password, Confirm password.
   - Include account type selection on Sign Up, Sign In page, Forgot Password page, Email Verification state, and Application Pending state.
3. Use client state only for UI interactions (password show/hide, account type, academic-year select default, six-code focus/advance, forgot-password error/notice, submit notices); no network calls, storage, or redirects.
4. Implement the mockup's visual hierarchy and layout closely on desktop and mobile, using existing tokens + `--color-surface`; no hardcoded colors; no generic gradients/shadows.
5. Header and landing links point to `/sign-in` and `/sign-up`; `/sign-in` ↔ `/sign-up` and Forgot Password links work; logo returns home; no dead links.
6. Admin layout/pages render in development for visual review with static `ADMIN` badge; production `/admin*` hidden by temporary `NODE_ENV` gate. No Clerk calls or errors remain in logs.
7. Keep forms cleanly typed; avoid `any`, duplicated giant components, or a fake auth abstraction layer.
8. Verify build under `cacheComponents: true`; no dynamic API/Suspense errors. Remove `app/admin/loading.tsx` if not needed.

## Security requirements

- No authentication provider, sessions, cookies, tokens, password handling, backend route handlers, or server actions in this phase.
- Do not store entered personal data in browser storage, cookies, URL query strings, logs, or server state; form state lives only in the mounted React component.
- Never log passwords, emails, or form values.
- Do not render a fake signed-in header, fake user menu, fake role badge from user input, or fake success state.
- Remove all Clerk secret/server usage; do not read or print `.env.local` or `.clerk/`; do not commit env files. Local Clerk keys may remain unused for later integration.
- Keep `/admin*` and `/student*` hidden in production via their temporary `NODE_ENV` gates; new `/club*` routes use the same gate per `prompts/club-dashboard-ui.md`. Auth screens are public and static; no protected data exists.
- No new dependencies and no changes to unrelated project functionality.

## Acceptance criteria

1. `@clerk/nextjs` remains installed in `package.json` but is completely unused; `proxy.ts`, Clerk appearance/helper modules, and Clerk catch-all auth pages are gone; no Clerk imports/provider/middleware/runtime references remain in app code.
2. Header signed-out state at desktop/mobile shows working `Log in` → `/sign-in` and `Sign up` → `/sign-up`; no auth Suspense fallback/user button/fake signed-in state; landing CTA links still go to `/sign-up`.
3. `/sign-in` matches the reference: logo, Welcome back, email, password with eye toggle, Remember me, Forgot password link, Sign In button, Create account link; valid submit shows honest not-connected notice only.
4. `/sign-up` matches reference in both states: Student (all 9 fields) and Club (all 9 fields incl. optional logo/website, description, representative info), role toggle styling, full-width red CTA with correct label, Sign in link; invalid submit uses native validation; valid submit shows honest not-connected notice.
5. `/forgot-password` shows email form + error state on invalid email and honest not-connected notice on valid submit; back link works; no email sent claim.
6. `/verify-email` shows 6 code inputs with focus behavior, resend countdown text, Verify Code button + honest notice, back link; no code verified.
7. `/application-pending` matches layout with clock icon, pending panel, Return to Sign In link, support text; copy does not claim a real submission; no dead support link.
8. Admin pages render in dev without redirects/Clerk logs and retain existing Admin Console visuals/topbar `ADMIN`; `/admin*` returns 404 in production via temporary gate. Student routes unchanged.
9. Responsive 1280px and 375px: auth cards centered, 2-col fields collapse on mobile, no horizontal page overflow, form CTA and links usable, keyboard focus visible, single `<h1>` per page.
10. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass; production auth routes return 200 and render without Clerk; no `.env.local` secrets in client bundles.

## Checks to run

From project root:

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`
4. `grep -rn "@clerk\|ClerkProvider\|clerkMiddleware\|useAuth\|clerkClient" app components lib 2>/dev/null` (expect no output; `package.json` still contains `@clerk/nextjs` but it is unused).
6. Browser verification via dev (`npm run dev` on the project's active port) and production (`npm run build && npm run start` on a test port): screenshots/checks at 1280px and 375px for all five/auth routes, console errors, single h1, no overflow, link navigation, form interactions, honest notices.
7. Production curl/status checks for `/sign-in`, `/sign-up`, `/forgot-password`, `/verify-email`, `/application-pending` (200) and `/admin`, `/admin/students`, `/admin/clubs`, `/admin/events` (404 via temporary gate), plus existing `/student*` gate unaffected.

## Exact manual test steps expected after implementation

1. Run `npm run dev` and open `http://localhost:3000/` at 1280px and 375px. Confirm header shows `Log in` and `Sign up` (mobile: open menu, both full-width), no Clerk/user button/loading pill; clicking each navigates to `/sign-in` and `/sign-up`; `Join HackForge` / `Get Started` still navigate to `/sign-up`.
2. Open `/sign-in` at 1280px. Confirm single flat #151314-style card on near-black with logo top-left, `Welcome back`, subtitle, Email address, Password with eye toggle (click toggles type text/password), Remember me, Forgot password?, red `Sign In` button, `Create an account` link; all fields start empty (only placeholders shown). Click Sign In with empty/invalid values → native validation; fill valid values and click Sign In → inline honest not-connected notice, no navigation/session. Check 375px no horizontal overflow.
3. Click `Create an account` → `/sign-up`. Confirm Student selected by default; fields Full Name, Personal Email, Password, Confirm Password, University Name, University Email, Field of Study, Academic Year, Technical Skills present with labels/placeholders, and all inputs start empty (Academic Year shows a placeholder option, not `3rd Year` as a value). Toggle Club → Club fields: Club Name, University Name, Club Description, Club Logo (Optional) visual upload control, Website or Social Link (Optional), Representative Full Name, Representative Email, Password, Confirm Password; active tab styles switch. Fill valid values and click `Create Club Account` → honest not-connected notice, no account/redirect; toggle back Student and check button label `Create Student Account`. Check footer `Sign in` link; check 375px fields stack in one column.
4. Click `Forgot password?` from Sign In → `/forgot-password`. Submit empty/bad email → red border + alert icon + `Please enter a valid university email address`; enter valid email and submit → honest not-connected notice (no email sent claim); click `← Back to Sign in` returns to `/sign-in`.
5. Open `/verify-email` directly. Confirm six code inputs, typing advances and Backspace moves back, resend countdown text, Verify Code button shows honest not-connected notice, back link returns to Sign In; 375px fits without overflow.
6. Open `/application-pending` directly. Confirm clock icon, `Application Pending Review`, pending panel, truthful preview copy, `Return to Sign In` navigates to `/sign-in`, `Contact Support` is non-dead muted text; no claim of real submission.
7. Open `/admin`, `/admin/students`, `/admin/clubs`, `/admin/events` in dev. Confirm Admin Console shell renders with `ADMIN` badge and unavailable states, no Clerk login redirect/log errors. Run `npm run build && npm run start`, confirm `/admin*` returns 404 due to temporary gate and `/student*` remains gated, while auth routes still render.
8. Run `/design-system` and landing page; confirm existing visuals and single h1 per page are unchanged; no console errors; grep for Clerk references returns none.

## Open questions for approval

None blocking. Confirm the decisions above (especially: keeping `@clerk/nextjs` installed but completely unused while leaving gitignored `.env.local`/`.clerk` untouched, placeholder-only example values, UI-only verification code interactions, restoring the temporary production 404 gate on `/admin`, and truthful preview copy/not-connected notices on form submissions). Also confirm whether to execute `prompts/club-dashboard-ui.md` (Club Overview / My Submissions / Submit Event) in the same implementation pass.
