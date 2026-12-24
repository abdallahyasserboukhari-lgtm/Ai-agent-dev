# Club Dashboard UI

## Goal

Implement the club dashboard UI from the user-supplied written reference specification:

1. **Club Overview** (`/club`): club identity strip, submission overview counts, recent submissions table.
2. **My Submissions** (`/club/submissions`): status tabs, search, full submissions table.
3. **Submit Event** (`/club/submit-event`): three-section event submission form with footer actions.

Use the existing HackForge design system and the structure established by `app/admin/*` and `app/student/*`. This is a UI + server-reader task only: no auth enforcement, Supabase persistence, mutations, or upload processing.

**Related prompt:** The companion "Club Sign Up (Authentication)" screen from the reference is handled as the Club account type in the UI-only Sign Up page described in `prompts/ui-only-authentication.md`. Clerk is not used in this phase; no authentication or Supabase registration is implemented here.

## Skills read

- `.agents/skills/frontend-design/SKILL.md` — visual direction, hierarchy, responsive layouts, and accessibility guidance.
- `.agents/skills/clerk/SKILL.md` and `.agents/skills/supabase/SKILL.md` (consulted in earlier prompts) — auth/data boundaries; no new Clerk/Supabase integration in this task.
- `node_modules/next/dist/docs/` — Cache Components, dynamic routes, `usePathname()` inside `<Suspense>` (learned during student dashboard implementation), Server/Client component boundaries.

## Existing code inspected

- `app/admin/layout.tsx`, `app/admin/page.tsx`, `app/admin/clubs/page.tsx`, `components/admin/admin-sidebar.tsx`, `components/admin/admin-topbar.tsx`, `components/admin/request-table.tsx`, `components/admin/empty-state.tsx`: admin console structure, topbar pattern, generic table, unavailable states.
- `app/student/layout.tsx`, `app/student/page.tsx`, `app/student/events/page.tsx`, `components/student/student-sidebar.tsx`, `components/student/student-sidebar-nav.tsx`, `components/student/student-page-header.tsx`, `components/student/student-button.tsx`, `components/student/student-table.tsx`, `components/student/empty-state.tsx`, `components/student/avatar.tsx`: student dashboard shell, `<Suspense>`-wrapped `usePathname()` nav, page header, compact rectangular buttons, table/empty-state conventions.
- `lib/admin/types.ts`: established status convention (`pending`, `approved`, `rejected`) and `ClubRequestRow` (`clubName`, `clubInformation`) — no new club profile fields invented.
- `lib/student/data.ts`, `lib/student/types.ts`: discriminated-union server reader pattern (`{ state: "unavailable" } | { state: "ok"; data: T }`).
- `app/globals.css`: design tokens (`near-black`, `dark-burgundy`, `crimson-red`, `warm-off-white`, `pure-white`, `muted-gray`, `panel`, `sidebar`, `table-head`, `status-upcoming`, `status-ongoing`), Inter `font-sans`, reduced-motion and focus-visible rules.
- `components/brand/logo.tsx`: `LogoLockup` (red bar + HackForge wordmark) reused by admin and student shells.
- `prompts/student-dashboard-ui.md`, `prompts/student-workspace-navigation.md`, `prompts/admin-dashboard.md`: existing dashboard prompt conventions.
- `package.json`: Next.js 16.5.3, React 19, Tailwind CSS 4, lucide-react; scripts `dev`, `build`, `start`, `lint` (no `typecheck` script).

## Decisions / assumptions

1. **No fake records, counts, or clubs.** Every reader in `lib/club/data.ts` returns `{ state: "unavailable" }`. All numbers, names, emails, badges, and rows render as truthful unavailable/empty states until Supabase is connected. Specifically, do not render `ACM Student Chapter`, `acm@university.edu`, `4 / 3 / 1 / 0`, or the five sample events.
2. **Derived counts.** When data becomes available, Overview summary counts (Approved / Pending Review / Rejected / Total Submitted) and My Submissions tab counts are computed from real submission rows so they always match the table (reference cleanup note #2). While unavailable, show `—` and omit tab counts rather than `0`.
3. **Club fields.** Reuse the established `ClubRequestRow` fields (`clubName`, `clubInformation`) plus `university` and `email` only as typed display fields for the identity strip; no invented documents, logos, or registration form. The `Verified Club` badge renders only when persisted data confirms it, never as a placeholder.
4. **Sidebar footer.** Show circular avatar, club name, and `"Club profile unavailable"` when data is unavailable; no fabricated email (reference cleanup note #1). Logout icon is disabled.
5. **Consistent top bar.** All three club screens use the same `ClubTopbar` (left muted `Club Portal`, right bordered badge with red checkmark + `CLUB`, 1px divider below) matching the Submit Event reference and admin topbar. No bell or duplicate CLUB pill in page headers (reference cleanup note #3).
6. **View Details links.** There is no submission detail route yet. Render `View Details →` as a disabled crimson text-styled button with `title="Submission details are not available yet"` so there are no dead links. `View all submissions →` links to `/club/submissions`.
7. **Submit Event is UI-only.** Form fields are typed, labelled, and use native validation attributes, but `Submit Event` is disabled with `title="Event submission is not available yet"` and no fake success message is shown. `Cancel` links to `/club/submissions`. The Format segmented control is client-side selection state only; no data is persisted.
8. **Dropdown option values.** Category select uses only the user-supplied sample category labels (`Coding`, `Hackathon`, `Design Sprint`, `Capture The Flag`) as placeholder options plus `"Select category"`; Team Size and Eligibility selects show only their disabled placeholder option because concrete option values have not been approved. Do not invent team-size limits or eligibility rules.
9. **Surface color token.** Add `--color-surface: #151314` to `app/globals.css` as the shared club/auth card surface token (matching `prompts/ui-only-authentication.md`) without changing `--color-panel` (`#111111`) used by admin/student/landing.
10. **Temporary production gate.** `app/club/layout.tsx` calls `notFound()` in production until real authentication + approved-club checks replace it, matching the student and admin UI temporary gates.
11. **No new dependencies**, no Clerk/Supabase installation, no changes to landing, admin, student, or auth routes.

**Unresolved decisions:**
- Exact URLs `/club`, `/club/submissions`, `/club/submit-event`.
- Whether the companion Club Sign Up authentication screen should be implemented in the next prompt (recommended: separate auth + registration prompt).

## Files likely to change

- `app/globals.css`: add `--color-surface`.
- `lib/club/types.ts`, `lib/club/data.ts` (new): typed club shell/overview/submissions readers returning `unavailable`.
- `app/club/layout.tsx` (new): production gate, sidebar shell, consistent ClubTopbar, main region.
- `app/club/page.tsx` (new): Club Overview.
- `app/club/submissions/page.tsx` (new): My Submissions with URL-driven filter/search.
- `app/club/submit-event/page.tsx` (new): Submit Event form.
- `components/club/*` (new): `club-sidebar.tsx`, `club-sidebar-nav.tsx`, `club-topbar.tsx`, `club-page-header.tsx`, `club-breadcrumb-or-header`, `club-avatar.tsx`, `club-topbar-actions.tsx`, `club-button.tsx`, `club-table.tsx`, `club-empty-state.tsx`, `submission-status-pill.tsx`, `club-identity-strip.tsx`, `submission-summary-cards.tsx`, `submission-filters.tsx`, `submit-event-form.tsx` (client for format selection only), `form-field.tsx`.
- `prompts/club-dashboard-ui.md` (this prompt).

## Visual interpretation & design system

- **Aesthetic:** dark editorial, flat, high-contrast, minimal. No gradients, glassmorphism, glow, drop shadows, or decorative blobs.
- **Palette (use existing tokens; `--color-surface` added for containers):**
  - Canvas: `--color-near-black` `#0b0809`
  - Surface/cards/tables: `--color-surface` `#151314`
  - Active nav fill & Verified/Approved tint: `--color-dark-burgundy` `#2d1213`
  - Brand accent/CTA/active indicator: `--color-crimson-red` `#e02838`
  - Primary text: `--color-warm-off-white` `#f1f0ea`, `--color-pure-white` `#fefefe`
  - Secondary labels/headers/placeholders: `--color-warm-off-white/60`, `--color-muted-gray`
  - Borders/dividers: 1px `--color-pure-white/10`
  - Status: Pending amber (`--color-status-ongoing`), Approved burgundy/rose (`--color-dark-burgundy` + `--color-status-upcoming`), Rejected deep red (`--color-crimson-red` tint).
- **Typography:** Inter (`font-sans`) throughout; large bold headings (~2rem), muted subtitle (~1rem), small uppercase letter-spaced labels (`CLUB CONSOLE`, table headers, form labels), large numerals in summary cards.
- **Icons:** lucide-react thin outline (1.5–1.75px stroke); `LayoutGrid` Overview, `FileText` My Submissions, `CalendarPlus` Submit Event, `Bell` (not used per decision 5), `Check` in CLUB badge, `LogOut`, `Calendar`, `Link`, `Upload`, `ChevronDown`, `Search`, `Plus`.
- **Desktop shell (16:9):** fixed ~240px left sidebar (`md:w-60`), 1px right divider, `LogoLockup` at top, uppercase `CLUB CONSOLE` section header, three stacked nav items, bottom user block above/below 1px horizontal line. Active item: rounded burgundy pill + vertical `#E02838` bar on left edge + red icon/text. Main area: `#0B0809`, topbar `h-16` with 1px bottom divider, generous padding (~32px horizontal, 32–40px vertical).
- **Spacing & radii:** 8px (`rounded-md`) controls, 12px (`rounded-xl`) panels, generous 20–24px card/table cell padding, 1px hairlines.
- **Responsive:** below `md` (768px), sidebar becomes a compact top header with horizontal scrollable nav and condensed user block, matching admin/student. No horizontal page overflow at 375px; wide tables scroll inside their panel. Form grid collapses from 2–3 columns on desktop to 1 column on mobile.
- **Accessibility:** semantic `<nav aria-label="Club">`, `aria-current="page"` on active nav, `<label htmlFor>` for every form control, `required` + `aria-required` where appropriate, `sr-only` captions for tables/search, visible focus-visible outline, disabled controls with `title` explanations, `prefers-reduced-motion` respected.

## Implementation requirements

**Shared shell**
- `app/club/layout.tsx`: production `notFound()` gate; `<ClubSidebar />` + `<ClubTopbar />` + `<main>`.
- `ClubTopbar` identical on all three screens: left muted `Club Portal`, right dark bordered badge with red checkmark + `CLUB`, 1px bottom rule.
- Sidebar nav uses `<Suspense>` around `usePathname()` (mandatory to avoid the Cache Components prerender error), with a fallback that renders the nav without active state.
- `ClubUserBlock` wrapped in `<Suspense>`, reading `getClubShellData()`.

**Screen 1 — Club Overview (`/club`)**
- Header row: `Club Overview`, subtitle `Welcome back` (or `Welcome back, <clubName>` when `ok`), right inline `+ Submit Event` primary button linking to `/club/submit-event`.
- Club Identity Strip: flat rounded `#151314` container; left circular club avatar, bold club name (or `Club` when unavailable), muted `University • email` line (or `Club profile unavailable`), `Verified Club` burgundy pill only when `ok` and verified; right compact summary `Total Submitted`, `Approved`, `Pending Review` with `—` when unavailable.
- Submission Overview Row: three equal-width flat `#151314` cards (no icons/charts): large numeral above muted label `Approved Events`, `Pending Review`, `Rejected Events`. `—` when unavailable; derived counts when `ok`.
- Recent Submissions: heading + muted subtitle `Tracking recently submitted hackathons and status.` Flat bordered table with header `EVENT TITLE`, `SUBMITTED ON`, `CATEGORY`, `STATUS`, `DETAILS`. Show up to 3 real rows when `ok`; unavailable state otherwise. Status pills from `submission-status-pill.tsx`; disabled `View Details →` button; footer red text link `View all submissions →` to `/club/submissions`.

**Screen 2 — My Submissions (`/club/submissions`)**
- Header row: `My Submissions`, subtitle `Review and track event submissions, approvals, and history.`, right `+ Submit Event` primary button.
- Filter/search toolbar: flat dark segmented tab bar in bordered `#151314` wrapper with `All`, `Pending`, `Approved`, `Rejected`; counts appended only when data is `ok` (derived from all rows), never fabricated. URL-driven filters (`?status=all|pending|approved|rejected`, `?q=...`) implemented as server-rendered links/form with validated params (no client-side filtering). Search input with magnifying glass icon and `Search submissions...` placeholder; submitting search preserves status.
- Table: `EVENT TITLE`, `SUBMITTED ON`, `CATEGORY`, `EVENT DATES`, `STATUS`, `DETAILS`; disabled `View Details →` button; unavailable/empty/no-match states.

**Screen 3 — Submit Event (`/club/submit-event`)**
- Header: `Submit Event`, subtitle `Provide required event details and registration link for admin review.`
- Single flat rounded `#151314` container with 1px border, separated by horizontal rules into three sections plus footer bar. Uppercase tracked muted labels with red `*` for required fields; flat dark inputs with 1px borders and muted placeholders.
- Section 1 — `1. Event Details`: 2-col `EVENT TITLE *` (text, placeholder `Enter event title`) and `EVENT CATEGORY *` (select, placeholder `Select category`); full-width `EVENT DESCRIPTION *` (textarea, `Describe event overview, tracks, and schedule...`).
- Section 2 — `2. Schedule & Format`: 3-col `START DATE *` (date + calendar icon, `YYYY-MM-DD`), `END DATE *` (date + calendar icon), `FORMAT *` (3-option segmented control `In-Person`, `Online`, `Hybrid`, default `In-Person`); 2-col `VENUE / LOCATION *` (`Enter venue or meeting URL`) and `REGISTRATION DEADLINE *` (date + calendar icon).
- Section 3 — `3. Registration & Requirements`: 2-col `REGISTRATION LINK *` (URL + link icon, `https://...`) and `TEAM SIZE *` (select, `Select min–max members`); 2-col `ELIGIBILITY *` (select, `Select eligibility`) and `ORGANIZER CONTACT EMAIL *` (email, `Enter club contact email`); 2-col `RULES & GUIDELINES (OPTIONAL)` (URL, `https://...`) and `MAX PARTICIPANTS (OPTIONAL)` (number, `Enter limit`); full-width `EVENT BANNER (OPTIONAL)` dashed 1px dropzone with upload arrow icon and `Drop PNG or JPG banner, or browse files` (disabled file input, no upload handling).
- Footer bar: right-aligned outlined `Cancel` button (links to `/club/submissions`) and disabled primary `Submit Event` button with explanatory `title`.
- Only the Format segmented control needs `"use client"` (local selection state); keep all other logic server-rendered.

## Security requirements

- `app/club/layout.tsx` production gate stays until real authentication + approved-club role checks are implemented. Never expose club dashboards to production users without that check.
- All data readers live in `lib/club/data.ts` on the server; UI never supplies role, approval status, club ownership, or counts from browser state.
- No service-role keys or secrets in client code; no new env vars.
- Do not persist, log, or display fabricated personal data; member/student private data is not shown on club screens.
- Every protected operation in future prompts must verify the authenticated user, approved club role, and ownership of the club's own submissions before reading or mutating records.

## Acceptance criteria

1. `/club`, `/club/submissions`, `/club/submit-event` all render the shared club shell: sidebar (`LogoLockup`, `CLUB CONSOLE`, Overview / My Submissions / Submit Event, active burgundy pill + red left indicator, bottom user block), consistent `ClubTopbar` (`Club Portal` / checkmark `CLUB`), and correct active nav state.
2. No sample club names, emails, counts, events, or dates appear anywhere; unavailable panels show truthful `—` / `The database is not connected.` states.
3. Overview shows identity strip, three count cards, recent submissions table headers, disabled `View Details →`, and working `View all submissions →`.
4. My Submissions shows segmented status tabs without fabricated counts, working status filter + search URL params, full table headers, and truthful unavailable/empty states.
5. Submit Event shows all three sections, all specified fields with labels/placeholders/required asterisks, segmented Format control, optional dashed banner dropzone, working `Cancel`, and disabled `Submit Event`.
6. Sidebar active states are correct on all three routes; no dead links; no `usePathname()` prerender error in dev or build.
7. Desktop (1280px) and mobile (375px) layouts have no page-level horizontal overflow; tables scroll inside panels; form collapses cleanly.
8. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass; production `/club*` routes return 404 via the temporary gate.

## Checks to run

- `npx tsc --noEmit` (run `npx next typegen` first if route types are stale)
- `npm run lint`
- `npm run build`

## Exact manual test steps expected after implementation

1. Start `npm run dev` and open `http://localhost:3000/club` at 1280px. Confirm `Club Overview`, `Welcome back`, `+ Submit Event`, identity strip with `Club profile unavailable` and no `Verified Club` badge, `—` summary counts, three count cards with `—`, Recent Submissions header/table with unavailable state, and `View all submissions →`.
2. Click `My Submissions` in the sidebar → `/club/submissions`. Confirm active nav (burgundy pill + red left bar), `All / Pending / Approved / Rejected` tabs with no fabricated counts, search input, and table with unavailable state.
3. Click `Pending` → URL `?status=pending`, Pending tab active. Type a search term and submit → `q` added while `status=pending` is preserved. Open `?status=invalid` → `All` active.
4. Click `View all submissions →` from Overview → `/club/submissions`.
5. Click `+ Submit Event` → `/club/submit-event`. Confirm active nav, `Club Portal` / `CLUB` top bar, all three sections and fields, `In-Person` active in Format segmented control, clicking `Online` / `Hybrid` toggles selection only, `Cancel` returns to `/club/submissions`, and `Submit Event` is disabled with a tooltip.
6. Open `/club`, `/club/submissions`, `/club/submit-event` at 375px width: confirm horizontal nav scroll, no page overflow, tables scroll inside panels, form fields stack in one column.
7. Stop dev server, run `npm run build && npm run start`, and confirm `/club`, `/club/submissions`, and `/club/submit-event` return 404 in production.
