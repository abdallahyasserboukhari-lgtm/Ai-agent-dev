# Student Workspace Navigation Fix

## Goal

Make the sidebar's **Event Workspace** and **Team Space** navigation items open their own screens instead of falling back to `/student/events` (My Events). The user reported that Event Workspace and Team Space "don't work" because both links currently resolve to the My Events route.

This is a follow-up to `prompts/student-dashboard-ui.md` (decision 8), which originally linked both sidebar items to `/student/events` until an active event/team could be resolved from data. That fallback makes the two nav destinations indistinguishable from My Events, so it needs to be replaced.

## Skills read

- `.agents/skills/frontend-design/SKILL.md` — design direction and dashboard UI conventions already applied in the student dashboard.
- `clerk`, `supabase`, `supabase-postgres-best-practices` skills were consulted during the initial dashboard prompt for the planned auth/data constraints; no new auth or database work is added here.

## Existing code inspected

- `components/student/student-sidebar-nav.tsx`: all four nav items; `Event Workspace` and `Team Space` both use `href: "/student/events"`. Active states already use `/student/events/*` and `/student/teams/*`.
- `components/student/student-sidebar.tsx`: wraps the nav in `<Suspense>`.
- `app/student/layout.tsx`: production `notFound()` gate and shared sidebar/main shell.
- `app/student/events/[eventId]/page.tsx`: Event Workspace screen (breadcrumb, disabled Create Team, event info card, teams table). Renders shell with unavailable states when data reader returns unavailable.
- `app/student/teams/[teamId]/page.tsx`: Team Space screen (breadcrumb, title, event summary strip, team members table). Renders shell with unavailable states when data reader returns unavailable.
- `lib/student/data.ts`, `lib/student/types.ts`: typed readers return `{ state: "unavailable" }` because Supabase is not connected.
- `components/student/*`: reusable table, empty state, event info card, team event summary, breadcrumb bar, buttons, badges.
- `prompts/student-dashboard-ui.md`: original approved spec and decisions.

## Decisions / assumptions

1. **Dedicated index routes** (proposed URLs):
   - `/student/event-workspace` — Event Workspace screen for the student's active/current event.
   - `/student/team-space` — Team Space screen for the student's active team.
2. **Truthful dev preview:** With Supabase not connected, both index routes render the same screen shells and unavailable states (`Event details unavailable` / `Teams unavailable`, `Team members unavailable`, `The database is not connected.`). No fake events, teams, members, IDs, or counts are added.
3. **Shared view components:** Extract `EventWorkspaceView` and `TeamSpaceView` from the dynamic pages so the dynamic routes and the new index routes render identical UI. Dynamic routes keep their ID-specific readers and `notFound()` behavior.
4. **Active-item resolution scaffolding:** Add `getActiveEventWorkspace()` and `getActiveTeamSpace()` readers in `lib/student/data.ts` for the index routes. They return `unavailable` now. When Supabase is connected later, they resolve the current student's active event/team; if none exists, a `not_found`/empty state is shown with a link back to My Events/Event Workspace.
5. **Sidebar update:**
   - `Event Workspace` → `/student/event-workspace`; active when pathname is `/student/event-workspace` or starts with `/student/events/` (not `/student/events`).
   - `Team Space` → `/student/team-space`; active when pathname is `/student/team-space` or starts with `/student/teams/`.
   - `Overview` and `My Events` active logic unchanged.
6. **Breadcrumbs:**
   - Index Event Workspace: `My Events / Event workspace` (`My Events` links to `/student/events`).
   - Index Team Space: `Event Workspace / Team workspace` (`Event Workspace` links to `/student/event-workspace`).
   - Dynamic routes keep existing breadcrumb behavior (`My Events / <event title>` and `Event Workspace / <team name>`).
7. **No new dependencies**, no auth/database setup, no mutation behavior. Create Team, Join Team, bell, and logout remain disabled.
8. Existing `/student`, `/student/events`, `/student/events/[eventId]`, and `/student/teams/[teamId]` routes remain reachable and unchanged in behavior. Production `/student*` gate remains `notFound()`.

**Unresolved decision:** Are the route URLs `/student/event-workspace` and `/student/team-space` acceptable, or would you prefer different slugs?

## Files likely to change

- `components/student/student-sidebar-nav.tsx`: new hrefs and active-state rules.
- `components/student/event-workspace-view.tsx` (new): shared Event Workspace screen view.
- `components/student/team-space-view.tsx` (new): shared Team Space screen view.
- `app/student/event-workspace/page.tsx` (new): index Event Workspace route.
- `app/student/team-space/page.tsx` (new): index Team Space route.
- `app/student/events/[eventId]/page.tsx`: use shared view.
- `app/student/teams/[teamId]/page.tsx`: use shared view.
- `lib/student/data.ts`: add active workspace/team readers.
- `app/student/page.tsx` / `components/student/team-status-card.tsx` only if active link targets need updating (e.g. no-active-team workspace link remains `/student/events` or points to `/student/event-workspace` — confirm during implementation).

## Implementation requirements

- Sidebar `Event Workspace` and `Team Space` links navigate to working screens and show the correct active item.
- New routes render full shared student shell with breadcrumb strip, bell + STUDENT badge, and the same layout/spacing/responsive rules as the existing screens.
- Dynamic route pages continue to read by `eventId` / `teamId` and render unavailable states in dev, or `notFound()` when `not_found`.
- Index pages read active workspace/team via new readers; `unavailable` renders the screen shell with unavailable states; `not_found` renders a clear empty state with a navigation action; future `ok` data renders populated UI using the existing typed props.
- All data access remains server-side. No client-side filtering/state added.
- Use existing design tokens only; no hardcoded colors or new dependencies.
- Responsive at 375px and 1280px, matching existing dashboard screens.

## Security requirements

- New routes live under `app/student/` and inherit the temporary production gate (404 until Clerk auth + approved-student check exists).
- Continue to enforce authentication/approval server-side in the future; never trust a client-supplied role, user ID, event ID, or team ID.
- Do not add fake records or dev-only sample data.
- Do not expose private member emails outside the team-space view.
- Do not alter landing, admin, auth, or design-system behavior.

## Acceptance criteria

1. Clicking sidebar `Event Workspace` opens `/student/event-workspace` with Event Workspace active in the sidebar, breadcrumb `My Events / Event workspace`, disabled Create Team, unavailable event details card, and Teams Looking for Members table with unavailable state.
2. Clicking sidebar `Team Space` opens `/student/team-space` with Team Space active in the sidebar, breadcrumb `Event Workspace / Team workspace` linking back to `/student/event-workspace`, unavailable event summary strip, and Team Members table with unavailable state.
3. Sidebar `My Events` still opens `/student/events` and is active only there; `Overview` still opens `/student`.
4. Existing dynamic routes `/student/events/[eventId]` and `/student/teams/[teamId]` still render as before and mark Event Workspace / Team Space active.
5. All existing links, filters, disabled controls, and unavailable states remain intact.
6. `npm run build` passes; production `/student*` routes still return 404.

## Checks to run

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`

## Manual test steps after implementation

1. Start dev server (`npm run dev`) and open `http://localhost:3000/student` at 1280px.
2. Click `Event Workspace` in the sidebar → opens `/student/event-workspace`, active item is Event Workspace (crimson on dark-burgundy), breadcrumb `My Events / Event workspace`, Event details unavailable card, disabled Create Team, Teams unavailable table.
3. Click `My Events` in breadcrumb → `/student/events`.
4. Click `Team Space` in the sidebar → opens `/student/team-space`, active item is Team Space, breadcrumb `Event Workspace / Team workspace`, unavailable event summary and Team Members table.
5. Click `Event Workspace` in the Team Space breadcrumb → `/student/event-workspace`.
6. Open `/student/events/demo-event` and `/student/teams/demo-team` → same existing screens, active nav states correct.
7. Repeat at 375px width: horizontal nav scrolls, pages do not overflow horizontally, tables scroll inside panels.
8. Stop dev server, run `npm run build && npm run start`, and confirm `/student`, `/student/events`, `/student/event-workspace`, `/student/team-space`, `/student/events/demo-event`, and `/student/teams/demo-team` return 404 in production.
