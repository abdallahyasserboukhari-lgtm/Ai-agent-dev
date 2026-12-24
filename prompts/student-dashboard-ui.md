# Prompt: Student Dashboard UI Shell and Read-Only Screens

## Goal

Implement the HackForge student dashboard UI from the four supplied reference screens:

1. Student Overview (`/student`): welcome header, student profile card, registered events table, team status panel.
2. My Events (`/student/events`): event participation tabs, event search, registered events table.
3. Event Workspace (`/student/events/[eventId]`): event summary card, "Create Team" control, teams looking for members table.
4. Team Space (`/student/teams/[teamId]`): team header with membership count, event summary strip, team members table.

The screens share one student layout: a dark sidebar with the student navigation and a bottom user block, plus a top right bell and "STUDENT" role badge.

This prompt covers the layout, navigation, the four pages, the reusable table/status/badge/empty-state components, and the server-side read functions that feed them. It does not include Clerk sign-in/protection, Supabase persistence, student registration/approval, notification behavior, logout behavior, team creation, or team joining. Those need their own prompts.

Per `AGENTS.md`, the dashboard must read real data from Supabase and must never show fake records. Until Supabase is connected, each data region shows a truthful unavailable state, matching the pattern already used by the admin dashboard.

## Skills read

- `.agents/skills/frontend-design/SKILL.md` (read in this session). Applied for: restrained dark dashboard design matching the existing HackForge tokens, a clear type hierarchy, accessible focus and contrast, and empty/unavailable states that explain the actual situation.
- Next.js docs in `node_modules/next/dist/docs/`:
  - `app/api-reference/file-conventions/page.md` (async `params`/`searchParams`)
  - `app/api-reference/file-conventions/layout.md`
  - `app/api-reference/file-conventions/dynamic-routes.md` (dynamic segments with Cache Components)
  - `app/api-reference/functions/not-found.md`
  - `app/api-reference/file-conventions/not-found.md`
  - `app/getting-started/caching.md` (`cacheComponents` and `<Suspense>` requirements)

Not yet read, and required only when auth/data are implemented in later prompts:

- `.agents/skills/clerk/SKILL.md`, `.agents/skills/clerk-nextjs-patterns/SKILL.md` (student route protection and approved-student check).
- `.agents/skills/supabase/SKILL.md`, `.agents/skills/supabase-postgres-best-practices/SKILL.md` (student/event/team tables, RLS, reads).

Not used: `ai-sdk`, `migrate-ai-sdk-v6-to-v7`. No AI feature is part of this task.

## Existing code inspected

- `package.json`: Next.js `16.5.3`, React `19.3.1`, Tailwind CSS `4.3.3`, `lucide-react`. Scripts: `dev`, `build`, `start`, `lint`. No `typecheck` script (run `npx tsc --noEmit` directly). No `@clerk/*` and no `@supabase/*` package is installed.
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`.
- `app/globals.css`: design tokens `near-black`, `dark-burgundy`, `crimson-red`, `warm-off-white`, `pure-white`, `muted-gray`, `cobalt-accent`, `status-open`, `panel`, `sidebar`, `table-head`; font vars `font-sans` (Inter) and `font-display` (Barlow Semi Condensed); utilities `text-h1`…`text-caption`; focus-visible and reduced-motion rules.
- `app/layout.tsx`: root layout with Inter + Barlow Semi Condensed, metadata, no auth provider.
- `app/admin/layout.tsx`: dev renders the admin shell, production calls `notFound()` as a temporary gate until Clerk auth is implemented; layout is sidebar + topbar + main.
- `app/admin/page.tsx`, `app/admin/students/page.tsx`, `app/admin/clubs/page.tsx`, `app/admin/events/page.tsx`: server pages that read through `lib/admin/requests.ts`; tables show "Requests unavailable" / "The database is not connected."
- `components/admin/*`: `admin-sidebar.tsx` (client, `usePathname` active state, links in horizontal scroll below `md`), `admin-topbar.tsx`, `page-header.tsx`, `admin-panel.tsx`, `request-table.tsx` (generic typed table + empty state + `DisabledDetailsButton`), `request-status.tsx`, `status-filter.tsx`, `empty-state.tsx`.
- `components/ui/*`: `button.tsx` (large rounded-full landing buttons), `status-label.tsx` (Upcoming/Open/Closed dot labels for the landing/design system), `search-input.tsx`, `date-chip.tsx`, `event-card.tsx`, `nav-link.tsx`. None of these is a direct fit for the compact rectangular dashboard controls in the student reference, except icons can come from `lucide-react`.
- `components/brand/logo.tsx`: `LogoMark` (HF mark) and `LogoLockup` (red HF mark + white "HackForge" wordmark).
- `lib/admin/*`: types, formatter, and reader functions returning a discriminated union with `unavailable`/`ok` states. No mock rows.
- `prompts/admin-dashboard.md`: prior UI decisions (dev preview, production 404 gate, typed columns, token-only colors, mobile horizontal nav and horizontally scrolling tables).
- `prompts/authentication.md`: prepared but not executed. Clerk keys exist in `.env.local`; no `/student` route exists, no `proxy.ts`, no Supabase files.
- `git status`: current work (landing, design system, admin UI, prompts) is uncommitted; do not revert or rewrite it.

## Visual interpretation of the reference screens

**Overall look**

- Dark theme using existing tokens only: near-black main background (`near-black`), slightly lighter panels (`panel`), sidebar (`sidebar`), table header (`table-head`), 1px `pure-white/10` borders, `crimson-red` accent.
- Inter (`font-sans`) for every dashboard heading, table, label, and control. Do not use `font-display` in the student dashboard; the reference is all Inter.
- The reference is desktop (1334px wide). Content is left aligned with generous whitespace; tables and panels span the full content width.
- Sidebar is approximately 230–240px wide on desktop; main content padding is approximately 32px horizontally with a 72px top band and a 1px divider under it.

**Sidebar (shared on all four screens)**

- Top: HackForge wordmark. Reference shows a 4px × ~32px crimson bar before "HackForge"; existing shells use `LogoLockup`. See decision 2.
- Section label: "STUDENT" in ~12px uppercase, tracked, muted (`warm-off-white/60`).
- Navigation items, icon + label, ~36–44px tall rows, ~12px horizontal padding, 8px radius:
  - Overview (`LayoutGrid` icon)
  - My Events (`Ticket` icon)
  - Event Workspace (`SquareTerminal` icon)
  - Team Space (`Users` icon)
- Inactive items: `warm-off-white/75`, icon same tone. Active item: `crimson-red` text and icon on a `dark-burgundy` pill, matching the admin sidebar treatment.
- Bottom user block pinned to the bottom of the sidebar, separated by a 1px `pure-white/10` border: 32px circular avatar/placeholder, student name (~14px, white), student email (~12px, muted), logout icon (`LogOut`) on the right. In this task the data is unavailable and logout is not implemented (see decisions).

**Top band, bell, and role badge**

- Root pages (Overview, My Events): the reference shows a ~72px top strip with a bottom divider; the page title row below it has the bell button and "STUDENT" badge on the right.
- Detail pages (Event Workspace, Team Space): the ~72px top strip contains a breadcrumb on the left (`My Events / Event Title 01`, `Event Workspace / Team Name 01`) and the bell + "STUDENT" badge on the right, with the divider below the strip. The page title follows below the divider.
- Bell: 32–36px square button, `panel` background, 1px `pure-white/10` border, 8px radius, muted bell icon. Notifications are not implemented (disabled placeholder).
- Role badge: compact pill (`STUDENT` uppercase ~12px semibold, crimson text on dark-burgundy with a subtle crimson border), matching the reference. It must come from server data once auth exists; in this task it is the static role label "STUDENT" (see decision 3).

**Page titles and headings**

- Page `<h1>`: ~32px semibold white, tight tracking.
- Page subtitle: ~16px muted (`warm-off-white/65`).
- Section headings: ~20px semibold white (`Registered Events`, `Team Status`, `Teams Looking for Members`, `Team Members`).
- Section count/supporting text: ~14px muted (`2 upcoming`, `3 / 4 Members`).

**Screen 1: Student Overview**

- Header: `<h1>Student Overview</h1>` with subtitle `Welcome back, <student name>`.
- Profile card: full-width panel, 12px radius, 1px `pure-white/10` border, `panel` background, ~20px padding. Left: 44px circular avatar, name (~18px semibold), meta line `<email> · <university>` muted ~14px, and a small "Student" badge (dark-burgundy/crimson tinted pill). Right, right-aligned on two lines: `Registered Events: N` and `Active Team: <name | None>` (labels muted, values white/semibold). When data is unavailable, show truthful placeholders (see decisions).
- "Registered Events" section: heading plus count line (`N upcoming`, or `Upcoming events` when count is unavailable).
- Registered events table: panel with header row (`EVENT TITLE`, `DATE`, `STATUS`, `WORKSPACE`), uppercase 12px tracked muted on `table-head`; body rows 15–16px white primary values; event status pill (`Upcoming` etc.); workspace action `Open Workspace →` in crimson text, linking to the event workspace.
- "Team Status" section: large empty-state panel (approx. 170px tall) with centered `Users` icon in muted gray, title `No active team yet` (~18px medium white), body `Join or create a team from an event workspace to collaborate.` (~14px muted), and a compact crimson button `Open Workspace` (~36px tall, 8px radius). When a team is active, the panel shows the team summary/open-team link instead; when data is unavailable, show the unavailable state (decision 1).

**Screen 2: My Events**

- Header: `<h1>My Events</h1>`, subtitle `Registered hackathons and participation status.` Bell + STUDENT badge on the right of the title row.
- Controls row:
  - Left: segmented tab group (`All`, `Upcoming`, `Ongoing`, `Completed`) in a `panel`/`pure-white/5` rounded container with a 1px border and 8–10px radius. Active tab has a lighter surface and white text; inactive tabs muted. Tabs are links that update `?status=all|upcoming|ongoing|completed`.
  - Right: search field with magnifier icon, placeholder `Search events...`, ~36px tall, ~250px wide on desktop, 8px radius, `panel` background and 1px border. Submitting updates `?q=...`; preserve the current status filter. Server-side validation only.
- Events table columns: `EVENT`, `ORGANIZER`, `DATE`, `FORMAT`, `STATUS`, `ACTION`.
  - Event title white; organizer muted; date range white; format (`In-Person`, `Online`, `Hybrid`) white; clustered status pills: Upcoming (crimson-tinted), Ongoing (amber-tinted), Completed (neutral gray); action crimson text `Open Workspace →` for upcoming/ongoing and `View Details →` for completed. Both link to the event workspace route in this UI task (there is no separate details screen in the references).
- Empty/unavailable state sits centered inside the table panel with header row retained, matching the admin table pattern.

**Screen 3: Event Workspace**

- Breadcrumb strip: `My Events` (muted link to `/student/events`) `/` event title (white); bell + STUDENT badge right.
- Header row: left `<h1>Event Title 01</h1>` (~32px semibold) with subtitle `Hosted by <club name>` muted ~16px; right primary crimson button `Create Team` (~36px tall, 8px radius, white text). Disabled in this task (decision 4).
- Event summary panel: full width, 12px radius, 1px border, `panel` background, ~20px padding.
  - Top row: four metadata blocks laid out horizontally with small muted label (~12px) above white value (~16px):
    - Calendar icon + `Date` / date range
    - Users icon + `Format` / `In-Person | Online | Hybrid`
    - MapPin icon + `Location` / venue
    - `Status` / status pill
  - Inset 1px divider below the metadata row.
  - Description line below the divider: `Join team formations, collaborate with fellow hackers, and build your solution for this event.` (or the event's actual description), muted ~14–15px.
- Section heading `Teams Looking for Members`.
- Teams table columns: `TEAM NAME`, `LOOKING FOR`, `MEMBERS`, `ACTION`.
  - Team name cell: ~15px medium white team name, with a muted ~13px subtitle `Looking for <skills>` (reference shows this subtitle and also repeats the skills in the `LOOKING FOR` column; keep both to match).
  - `LOOKING FOR` column: skills list, white.
  - `MEMBERS` column: `<current> / <max> members` (for example `2 / 4 members`); see decision 5.
  - `ACTION` column: compact outline button `Join Team` (dark/transparent background, 1px `pure-white/15` border, 8px radius, crimson text). Disabled in this task (decision 4).
- Empty/unavailable state inside the table panel when no teams or data is unavailable.

**Screen 4: Team Space**

- Breadcrumb strip: `Event Workspace` (muted; link to event workspace when available) `/` team name (white); bell + STUDENT badge right.
- Header: `<h1>Team Name 01</h1>` (~32px semibold) with an inline gray pill `3 / 4 Members` (~12px, `pure-white/8` background, rounded-full/md) directly after it; subtitle `Team workspace for event collaboration.` muted ~16px.
- Event summary strip panel: full width compact panel with 4 inline metadata blocks: Event (calendar icon + event title), Date (date range), Format (users icon + format), Status (status pill), and a right-aligned crimson `View Event →` link to the event workspace route. No description row.
- Section heading `Team Members`.
- Members table columns: `MEMBER`, `ROLE`, `EMAIL`, `STATUS`.
  - Member cell: 28–32px circular avatar + member name white (~15px).
  - Role pill: `Team Lead` (dark-burgundy/crimson tinted), `Member` (neutral `pure-white/8`, muted/white text).
  - Email white/muted (~15px). Only visible inside the private team space once auth/data exist.
  - Status pill `Joined` neutral gray tinted.
- Empty/unavailable state inside the table panel when data is unavailable or no members can be read.

**Status and role pills**

- One shared event participation pill component with three states:
  - `upcoming`: dark crimson-tinted background, crimson/light-red text.
  - `ongoing`: dark amber-tinted background, amber text (add a `--color-status-ongoing` token if needed).
  - `completed`: neutral `pure-white/8` background, muted/off-white text.
- Pills are ~24px tall, rounded-full, 12px medium text, horizontal padding ~12px. Text is always present; color is never the only indicator. (The first reference mock shows a slightly brighter fill for "Upcoming" than screens 2–4; normalize on the crimson-tinted treatment for consistency across all four screens.)
- Role/status pills for team members: `Team Lead` crimson tinted, `Member` and `Joined` neutral.

**Buttons, inputs, tables, spacing**

- Compact dashboard buttons (new `StudentButton` or equivalent): height ~36–40px, 8px radius, ~16px horizontal padding, 14px medium text. Primary: `crimson-red` fill + `pure-white` text. Outline: transparent/panel background, `pure-white/15` border, `crimson-red` text. Disabled controls keep their shape but show `disabled`, `cursor-not-allowed`, and reduced opacity with an accessible reason.
- Table panels: `rounded-xl border border-pure-white/10 bg-panel overflow-hidden`; header `bg-table-head`, `text-xs uppercase tracking-wider text-warm-off-white/70`; row padding ~16px 20px, `border-b border-pure-white/10 last:border-b-0`; horizontal scroll inside the panel on narrow screens with a `min-w` so columns stay legible.
- Panels and cards: `rounded-xl`, 1px `pure-white/10` border, `bg-panel`, ~20–24px padding.
- Use 4/8/12/16/24/32px spacing rhythm. Section gap ~28–32px.
- No hardcoded hex colors in components. Reuse tokens; add tokens to `app/globals.css` only when the reference colors cannot be expressed with existing tokens (for example the ongoing amber).

**Responsive behavior**

- Below `md` (768px), the sidebar becomes a compact top header: logo/section label plus horizontal scrollable navigation and the user block condensed, matching the admin responsive approach. Nothing overflows the viewport at 375px.
- Main content padding reduces to ~20px. Page header row stacks title/subtitle and bell/badge if needed. Profile card stacks its info and counts. Event metadata blocks wrap to a 2-column grid. Controls row stacks tabs above the full-width search. Tables scroll horizontally inside their rounded panel; the panel itself never causes page-level overflow.
- All touch targets are at least 40px where practical; links and buttons have visible keyboard focus (global focus ring).

**Accessibility**

- Exactly one `<h1>` per page.
- Sidebar nav has `aria-label="Student"`, items have `aria-current="page"` when active.
- Tables use real `<table>`, `<thead>`, `<th scope="col">`, and row headers where appropriate.
- Icon-only controls (bell, logout, avatar) have accessible names; decorative icons use `aria-hidden="true"`.
- Search input has a label (visible or `sr-only`); tabs expose the selected state via `aria-current`/appropriate semantics.
- Disabled controls explain they are unavailable yet via accessible text (`aria-describedby` or `title` + visible text), not color alone.

## Decisions and assumptions

Proposed for approval (see open questions):

1. **Data before Clerk/Supabase:** No auth or database exists yet. Proposed: follow the admin pattern. `lib/student/data.ts` exposes server-side readers returning a discriminated union such as `{ state: "unavailable" } | { state: "ok", ... }`; currently every reader returns `unavailable`. No mock students, events, teams, members, or counts are added. Tables/panels render truthful states:
   - Tables: title `Events unavailable` / `Teams unavailable` / `Team members unavailable` / `Registered events unavailable`, body `The database is not connected.`
   - Profile/user block: neutral avatar placeholder, name `Student`, meta `Profile unavailable`, role badge `Student`/`STUDENT`, counts shown as `—` instead of numbers.
   - Team Status/Team Space: `Team status unavailable` / `The database is not connected.` when the reader is unavailable; the reference's `No active team yet` state renders only when data is available and confirms no active team.
   - Dynamic detail routes still render their page shell with unavailable states in development so layout can be reviewed; they do not call `notFound()` for an unavailable database. Once data exists, missing/inaccessible event or team IDs call `notFound()` on the server.
2. **Sidebar logo:** Reuse the existing `LogoLockup` (HF mark + wordmark) for consistency with the landing page and admin shell, or use the reference's red-bar wordmark. Recommend reusing `LogoLockup`.
3. **Temporary access gate:** `app/student/layout.tsx` calls `notFound()` in production until Clerk auth + approved-student checks are implemented, and renders the shell in development for design review. The future auth/student-registration prompt must replace this with real server-side checks (signed-out → sign-in; non-student/pending/rejected → denied). The role badge and user block then read server-resolved student data; never client data.
4. **Mutations and unimplemented controls:** `Create Team`, `Join Team`, notification bell, and logout are rendered as disabled controls in this task because their features are separate prompts. They are not dead links. Real navigation links work between all four screens (Overview/My Events → Event Workspace, Team Space → View Event, sidebar, breadcrumbs, Team Status `Open Workspace` → `/student/events` when no active team).
5. **Team fields from the reference:** The reference displays team capacity (`2 / 4 members`), `Looking for` skill lists, a `Team Lead` role label, and member emails in the private team space. `AGENTS.md` says team capacity, leadership permissions, and member data need approval. Proposed: include these as display-only fields in the student types/UI for now (no capacity enforcement, no permission logic), with member emails limited to the private team-space view once auth exists. Confirm this is acceptable, or remove capacity/role/email columns from the UI.
6. **Search and filter behavior:** My Events tabs and search are URL-driven server components (`?status=all|upcoming|ongoing|completed`, `?q=...`), not client state. Tabs are links that preserve `q`; search is a GET form that preserves `status`. Server code validates `status` against the allowed list (invalid → `all`) and trims/limits `q`. The readers accept these filters and currently return `unavailable`; once Supabase is connected filtering is applied server-side. No client-side filtering.
7. **Event actions in My Events:** `Open Workspace →` and `View Details →` both link to `/student/events/[eventId]`; the references define no separate details page. Completed events can open the same event workspace shell.
8. **Routes and sidebar destinations:** Routes are `/student`, `/student/events`, `/student/events/[eventId]`, `/student/teams/[teamId]`. Sidebar `Event Workspace` and `Team Space` link to `/student/events` as a fallback until an active workspace/team can be resolved from data; their active state is based on `/student/events/[id]` and `/student/teams/[id]` respectively.
9. **Role badge source:** In this UI task the badge text is the constant role label from the page shell (`STUDENT`/`Student`) because there is no session. It must not be wired to any client-supplied value; the future auth prompt replaces it with server-resolved role data.
10. **Date/format display:** Event readers return display-ready values/types for now (date range label, format union mapped to labels, status union) so the UI contains no date-format assumptions that conflict with a future schema. Filtering/sorting logic stays in the reader. Types stay small and limited to fields shown in the four references.

## Files likely to change

New files:

- `app/student/layout.tsx`: temporary production gate, sidebar, main content shell.
- `app/student/page.tsx`: Overview.
- `app/student/events/page.tsx`: My Events (reads validated `searchParams`; wrap request-time content in `<Suspense>` or provide `loading.tsx` as required by Cache Components).
- `app/student/events/[eventId]/page.tsx`: Event Workspace (do not await `params` at layout/top level; render param-dependent content inside `<Suspense>` as documented for Cache Components, or use `generateStaticParams`/`loading.tsx` so `next build` succeeds).
- `app/student/teams/[teamId]/page.tsx`: Team Space (same Cache Components handling).
- `components/student/student-sidebar.tsx` (client): active state from `usePathname`, horizontal scroll on mobile, bottom user block placeholder.
- `components/student/student-page-header.tsx` (or header + breadcrumb components): title/subtitle row with bell + role badge; breadcrumb strip for detail pages.
- `components/student/role-badge.tsx`, `components/student/event-status-pill.tsx`, `components/student/team-badge.tsx`: pill components.
- `components/student/student-button.tsx`: compact primary/outline button/link and disabled variants.
- `components/student/avatar.tsx`: circular initials/icon/placeholder avatar (no external image or fake portrait).
- `components/student/student-panel.tsx`, `components/student/empty-state.tsx` (or reuse existing admin EmptyState only if visually identical; prefer student-local component to avoid coupling).
- `components/student/student-table.tsx`: generic typed table with header, empty/unavailable state, and horizontal scroll.
- `components/student/profile-card.tsx`, `components/student/team-status-card.tsx`, `components/student/event-info-card.tsx`, `components/student/event-filters.tsx` (server links + GET form).
- `lib/student/types.ts`: student, event, team, member row types, status unions, filter parser/validator, read result union.
- `lib/student/data.ts`: server-side readers `getStudentShellData()`, `getStudentOverview()`, `getStudentEvents(filters)`, `getEventWorkspace(eventId)`, `getTeamSpace(teamId)`. All return `unavailable` until Supabase is connected.

Possible small change:

- `app/globals.css`: add `--color-status-ongoing` (and only any other token strictly required by the reference). No other changes.

Explicitly unchanged:

- Landing page, design-system route, admin routes/components/libs, `components/ui/button.tsx`, `components/ui/status-label.tsx`, `next.config.ts`, `package.json`, `.env.local`, existing prompts.

## Implementation requirements

- Server Components by default. The only client component needed is the sidebar (`usePathname`); filters/search are server-rendered links/forms. Do not add `useState`/`useEffect` filtering.
- No new dependencies. Use `lucide-react` icons and existing Tailwind v4 tokens. No `any`.
- `app/student/layout.tsx` keeps the temporary production 404 gate and never renders protected content in production before Clerk/Supabase exist.
- Pages read data on the server via `lib/student/data.ts` and render discriminated-union states: `unavailable` vs `ok` (and `not_found` for detail routes when data exists). Components must handle both populated and unavailable states; populated components are typed and ready for the Supabase prompt.
- No fake rows, sample users, sample events, sample teams, or hardcoded counts anywhere in production paths. Do not add a dev-only sample data toggle in this task unless the user explicitly approves decision 1's alternative.
- Dynamic route params: validate non-empty strings; avoid awaiting `params` at the top level of layout/page under Cache Components. Wrap param-dependent content in `<Suspense>` with a skeleton/loading fallback, or add `loading.tsx`, so `next build` passes. Same for `searchParams` on My Events.
- Sidebar active state:
  - `/student` exact → Overview
  - `/student/events` exact → My Events
  - `/student/events/...` nested → Event Workspace
  - `/student/teams/...` → Team Space
- Filters: `parseEventStatusFilter(value)` allows `all | upcoming | ongoing | completed` and defaults to `all`; `q` is trimmed and capped (for example 80 characters) before passing to the reader. Unknown/invalid values never error.
- Table component takes typed column definitions; row key is `id`; empty/unavailable state renders inside the table with headers retained, matching admin table behavior.
- Use the existing `LogoLockup` unless decision 2 changes; do not copy reference mock content as real data.
- Disabled controls use real `disabled` attributes and accessible descriptions; real navigation uses `next/link`.
- Keep code organized and small: page files compose components; business/data logic stays in `lib/student/`.

## Security requirements

- No public production access to `/student/*` before authentication and approved-student authorization exist (temporary `notFound()` gate in production).
- Never gate access only by hiding navigation. The future auth prompt must enforce signed-in + approved student on every `/student/*` page/action on the server; this task leaves a clear TODO/comment pointing to that replacement.
- Student, event, team, and member data are read only in server code. No service-role key or Supabase secret in client components. No browser-supplied identity, role, approval status, event registration, or team membership is trusted.
- Team member emails are private to the team space; do not render them on Overview, My Events, or Event Workspace.
- No mutation (create team, join team, profile update, logout, notification read/write) is added in this task. Disabled controls must not perform requests.
- No fake/placeholder personal data that could be mistaken for a real student; unavailable labels explain the state.
- Log server-side read failures without tokens, emails, or unnecessary personal data. Fail closed on unexpected reader errors.

## Acceptance criteria

1. `/student`, `/student/events`, `/student/events/[eventId]`, and `/student/teams/[teamId]` exist and render the shared student shell: sidebar with HackForge lockup, "STUDENT" label, four nav items with correct active states, bottom user block; top right bell + STUDENT badge; correct page headers/breadcrumbs.
2. All four layouts match the reference structure at 1280px: panels, borders, typography hierarchy, table column headers, pill styles, buttons, spacing, and colors using existing tokens (plus any approved new token).
3. In development, every data-driven table/panel shows the truthful unavailable copy (`... unavailable` / `The database is not connected.`) with no mock rows, fake names, fake counts, or fake teams. Populated components exist and are typed for when Supabase is connected.
4. In production, `/student*` returns 404 (temporary gate) and exposes no student data.
5. My Events tabs update the URL query (`?status=...`), search submits `?q=...` while preserving status, and invalid status falls back to `all`. No mutation routes exist.
6. All links work: Overview and My Events workspace links → `/student/events/[eventId]`; Team Space `View Event →` → event workspace; breadcrumbs navigate back; sidebar links resolve without dead ends.
7. `Create Team`, `Join Team`, bell, and logout are disabled with accessible explanations and make no requests.
8. At 375px, navigation becomes a compact horizontal/top bar, no page-level horizontal overflow occurs, tables scroll inside their panels, and all controls remain usable.
9. Exactly one `<h1>` per page; nav has `aria-label`/`aria-current`; tables use semantic headers; icon-only controls have accessible names; focus states are visible.
10. No hardcoded hex values in components; no changes to admin/landing/design-system behavior.
11. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass from the project root.

## Checks to run

From the project root (there is no `typecheck` script):

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`
4. `npm run dev`. Open `http://localhost:3000/student`, `/student/events`, `/student/events/demo-event`, `/student/teams/demo-team` at 1280px and 375px. Compare each against its reference screen and verify unavailable states, nav active states, links, filters, and disabled controls.
5. Check keyboard focus order and `aria-*` states (nav, tabs, disabled controls).
6. Run `npm run build && npm run start` and confirm `/student` and the detail routes return 404 in production.

Report exact command output. Do not claim a check passed unless it was run.

## Manual test steps (after implementation)

1. Run `npm run dev` and open `http://localhost:3000/student`.
2. Confirm the sidebar shows the HackForge lockup, "STUDENT", Overview/My Events/Event Workspace/Team Space, with Overview active (crimson on dark-burgundy), and the bottom user block. Confirm the top right has the bell and STUDENT badge.
3. Confirm the "Student Overview" title/subtitle, profile card with unavailable profile/count placeholders, Registered Events table with headers and unavailable state, and Team Status panel with unavailable state. Confirm no fake names, events, or counts appear.
4. Open `/student/events`. Confirm My Events is active, the title/subtitle, the All/Upcoming/Ongoing/Completed tabs with All active, the search field, and the events table headers with unavailable state.
5. Click Upcoming; confirm the URL becomes `?status=upcoming`, Upcoming is selected, and the unavailable state remains. Submit a search term; confirm `q` is added and `status` is preserved. Open `/student/events?status=bogus`; confirm All is selected.
6. Open `/student/events/demo-event`. Confirm Event Workspace is active, the breadcrumb shows `My Events / Event workspace` (or event title once data exists), bell + STUDENT badge sit in the top strip, the header/subtitle and disabled Create Team button render, the event summary panel and unavailable state render, and the Teams Looking for Members table shows headers with unavailable state. Confirm Create Team and Join Team controls are disabled.
7. Click the `My Events` breadcrumb; confirm it returns to `/student/events`.
8. Open `/student/teams/demo-team`. Confirm Team Space is active, the breadcrumb shows `Event Workspace / Team workspace`, the title/subtitle, event summary strip, View Event link back to the event workspace, and the Team Members table headers with unavailable state.
9. At 375px, repeat all four pages: confirm nav is horizontal/condensed, nothing overflows the viewport, tables scroll inside their panels, and the search field is full width.
10. Run `npm run build && npm run start` and open `/student`; confirm a 404 page and no student data.

## Open questions for approval

1. **Data unavailable state:** Keep the admin pattern — dev preview with truthful unavailable states and no mock rows (recommended), or show reference sample content in development only?
2. **Team reference fields:** Approve including display-only `looking for` skills, team capacity (`2 / 4 members`), `Team Lead`/`Member` role labels, and member emails in the private Team Space (recommended, matching the references; future team/auth prompts add enforcement and access control), or remove capacity/role/email columns for now?
3. **Temporary access gate:** Keep the production 404 gate + dev preview until Clerk/Supabase/student-approval are implemented (recommended, consistent with admin), or wait and wire student auth first?
4. **Sidebar logo:** Reuse the existing `LogoLockup` (recommended, consistent with admin/landing) or build the reference red-bar "HackForge" lockup?

I prepared the implementation prompt at prompts/student-dashboard-ui.md. Is this good to execute?
