# Prompt: Admin Dashboard UI and Read-Only Request Overview

## Goal

Implement the HackForge admin dashboard from the four supplied reference screens:

1. Overview (`/admin`): three section cards and a "Recent requests" table.
2. Student requests (`/admin/students`): "All submissions" table with a status filter.
3. Club requests (`/admin/clubs`): "All submissions" table with a status filter.
4. Event requests (`/admin/events`): "All submissions" table with a status filter.

The screens share one admin layout: a dark sidebar with the admin console navigation, and a top bar with an "Administration" label and an "ADMIN" role badge.

This prompt covers the layout, navigation, the four pages, the table and empty-state components, and the server-side read functions that feed them. It does not include approve or reject actions, the request detail view, or Clerk sign-in. Those need their own prompts (see decisions).

Per `AGENTS.md` section 16, the dashboard shows real counts and statuses from Supabase. It must never show fake records. Until Supabase is connected, each table shows the "Requests unavailable" state from the reference.

## Skills read

- `frontend-design` (read in this session). Applied for: a restrained admin layout, a clear type hierarchy, and an empty-state message that explains what happened.

Not yet read, and required before coding:

- `clerk` / `clerk-nextjs-patterns` (admin route protection, server-side role checks). Needed for the access rules in this prompt.
- `supabase` and `supabase-postgres-best-practices` (request table reads, row-level security). Needed for the data layer.
- Next.js docs in `node_modules/next/dist/docs/` for layouts, `searchParams`, `notFound`, and server components.

Not used: `ai-sdk`, `migrate-ai-sdk-v6-to-v7`.

## Existing code inspected

- `package.json`: no `@clerk/*` and no `@supabase/*` packages are installed yet. No `typecheck` script exists.
- `app/`: `page.tsx` (landing page), `layout.tsx` (fonts, metadata), `globals.css` (design tokens), `design-system/page.tsx`. No `/admin` route exists.
- `components/ui/`: `button.tsx`, `nav-link.tsx`, `status-label.tsx`, `date-chip.tsx`, `search-input.tsx`, `event-card.tsx`. The `status-label` component is the closest existing match for request status pills.
- `components/brand/logo.tsx`: `LogoMark` (traced HF mark) and `LogoLockup` (mark plus "HackForge" wordmark).
- `components/landing/*`: landing components. Not part of this task.
- `components/layout/site-header.tsx` and `site-footer.tsx`: public-site chrome. Not used by the admin layout.
- Fonts: Inter (body and UI) and Barlow Semi Condensed (display). The admin reference uses Inter for everything, so the admin pages use `font-sans` for headings too.

## Visual interpretation of the reference screens

**Overall**

- Dark theme. The main content background is near-black, about `#0A0A0A`.
- The sidebar is slightly lighter, about `#121212`, with a 1px right border.
- Content is inset from the sidebar by about 48px. The content column is flexible and fills the remaining width. Titles and tables use the full content width.

**Sidebar (about 260px wide, desktop)**

- Top: a 4px wide, 32px tall crimson bar, then "HackForge" in white, about 28px, semibold. Note that the reference uses this red-bar lockup, not the HF mark. See decision 2.
- Below the logo, about 56px down: "ADMIN CONSOLE" in 14px uppercase, tracked, muted gray.
- Navigation items, each 16px tall text with a 20px icon on the left and about 16px of vertical spacing between items:
  - Overview (database icon)
  - Student Requests (users icon)
  - Club Requests (users icon)
  - Event Requests (inbox icon)
- Inactive items: warm off-white at about 75% opacity, icon in the same muted tone.
- Active item: crimson text, on a dark-burgundy rounded pill (about 8px radius) with about 12px horizontal padding.

**Top bar**

- Left: "Administration" in 14px, muted.
- Right: a dark pill (about 36px tall) with a crimson check icon and "ADMIN" in white, 14px, semibold. This badge shows the signed-in user's role. It must come from the server, not from the browser.
- A 1px divider sits below the top bar, full width of the content column.

**Page header**

- Title (for example "Overview", "Student requests") in white, about 36px, semibold, Inter.
- Subtitle in muted gray, about 18px:
  - Overview: "Registration and event review"
  - Student requests: "Review student information, university details, and submitted skills."
  - Club requests: "Review university clubs before granting access to event submissions."
  - Event requests: "Review club submissions before making events available to students."

**Overview cards**

- Three equal cards in one row (stacked on mobile). Each card has a 1px border, a slightly lighter surface, about 12px radius, and about 24px padding.
- Card content: a crimson icon (users for student and club requests, inbox for event requests) followed by a 18px medium title, then a muted 16px description:
  - "Student requests": "Review student registrations"
  - "Club requests": "Review club registrations"
  - "Event requests": "Review event submissions"
- Each card links to its section page.

**Recent requests panel (Overview)**

- A large panel below the cards: title "Recent requests" (24px, semibold), subtitle "Student, club, and event submissions" (16px, muted).
- Table columns: Request, Category, Status, Submitted, Details (right-aligned).

**Section panels (Students, Clubs, Events)**

- A single panel with a title "All submissions" (24px, semibold) and, on the right, a select control labeled "All requests" with a chevron. The select is styled as a dark input with a 1px border and about 8px radius.
- Table columns:
  - Student requests: Student, University, University email, Skills, Status, Submitted, Details
  - Club requests: Club name, Club information, Status, Submitted, Details
  - Event requests: Event title, Submitting club, Status, Submitted, Details

**Table styling**

- Header row: dark surface (about `#1A1A1A`), uppercase 12px, tracked, muted, medium weight. Rows are separated by a 1px divider.
- Body rows, when present: 16px, white for primary values, muted for secondary values. Status shown with the existing status-label style. Dates in a short format.
- Details column: right-aligned text action. In this task it is a disabled control (see decision 3).

**Empty state (all four tables, when the database is not connected)**

- Centered inside the table area, about 120px tall:
  - Title: "Requests unavailable" (18px, white, medium)
  - Body: "The database is not connected." (16px, muted)
- The message describes the actual state. It is not a generic error.

## Decisions and assumptions

These are proposed for approval (see questions at the end).

1. **Access before Clerk and Supabase:** The admin pages must not be public. Proposed: `app/admin/layout.tsx` calls `notFound()` in production until the Clerk prompt is approved and implemented. In development, the pages render with the "unavailable" state so the design can be reviewed. The server never reads request data in this task.
2. **Sidebar logo:** The reference shows a red bar followed by the "HackForge" wordmark. The brand logo is the HF mark. Proposed: use the HF mark in the sidebar to match the landing page, and keep the red-bar lockup only if you want it. Confirm which one.
3. **Details action:** The reference shows a "Details" column but no detail screen. Proposed: render "Details" as a disabled control. The detail view with approve and reject is a separate prompt (`prompts/request-review.md`), as required by `AGENTS.md` section 9.
4. **Status filter:** The "All requests" select filters by URL query parameter (`?status=all|pending|approved|rejected`). Options: All requests, Pending, Approved, Rejected. Filtering happens on the server. Until data exists, the filter has no effect on the empty state. Proposed: a small client component that updates the URL.
5. **Overview counts:** The reference shows no counts on the section cards. Proposed: keep the reference exactly. Real counts are added in the data prompt, once Supabase is connected (`AGENTS.md` section 16 requires real counts, not hardcoded numbers).
6. **Mobile layout:** The reference is desktop only. Proposed: under 768px, the sidebar becomes a horizontal navigation bar above the content, and the tables scroll horizontally inside their panels.
7. **Request data layer:** `lib/admin/requests.ts` exports one function per table (students, clubs, events, and recent). Each returns a discriminated union: `{ state: "unavailable" }` or `{ state: "ok", rows }`. Until Supabase is connected, every function returns `unavailable`. No mock rows are created.

## Files likely to change

- `app/admin/layout.tsx` (new): sidebar, top bar, access gate.
- `app/admin/page.tsx` (new): Overview.
- `app/admin/students/page.tsx` (new).
- `app/admin/clubs/page.tsx` (new).
- `app/admin/events/page.tsx` (new).
- `components/admin/admin-sidebar.tsx` (new): nav with active state from `usePathname`, so it is a client component.
- `components/admin/admin-topbar.tsx` (new).
- `components/admin/page-header.tsx` (new).
- `components/admin/request-table.tsx` (new): generic table with column definitions.
- `components/admin/empty-state.tsx` (new): "Requests unavailable" state.
- `components/admin/status-filter.tsx` (new, client): URL-driven select.
- `lib/admin/requests.ts` (new): read functions returning the discriminated union.
- `lib/admin/types.ts` (new): request types. Field shapes follow `AGENTS.md` sections 7.2–7.4.
- `app/globals.css`: only if a new token is needed. Prefer existing tokens. Add an admin surface token only if the reference colors cannot be expressed with existing tokens.

No changes to the landing page, the design-system board, `next.config.ts`, or `package.json` (no new dependencies in this task).

## Implementation requirements

- Server Components by default. Only the sidebar (active state) and the status filter are client components.
- `app/admin/layout.tsx` applies the access gate before rendering any child. The gate is server-side. A hidden link is never the only protection.
- Each page reads its data on the server through `lib/admin/requests.ts`. Pages receive the discriminated union and render either the table or the empty state. No `any`.
- The table component takes typed column definitions. Each row is typed from `lib/admin/types.ts`.
- The status filter validates its query value against the allowed list. Unknown values fall back to "all".
- Use design tokens and the existing `Button`, `StatusLabel`, and `NavLink` components where they fit. Do not hardcode hex values in components.
- Icons from `lucide-react`, which is already installed.
- Every table and form control has a visible label or an accessible name.
- Do not show student emails, skills, or club information outside the admin area.
- Log server-side read failures without logging personal data.

## Security requirements

- No public route for `/admin` in production until the Clerk prompt is complete (decision 1).
- Admin role is checked on the server only. The role badge text comes from the verified server session, not from a client value.
- No service-role key or Supabase secret in any client component.
- Request data is read only by server code. Query parameters are validated and never interpolated into SQL.
- No mutation (approve, reject, create, update, delete) is added in this task.
- Read functions return only the fields each table displays.

## Acceptance criteria

1. `/admin`, `/admin/students`, `/admin/clubs`, and `/admin/events` match the four reference screens: sidebar, top bar, page headers, cards, table columns, and empty state, at 1280px.
2. The active sidebar item and the page match each other on each route.
3. In development, every table shows "Requests unavailable" and "The database is not connected." No mock rows appear.
4. In production, `/admin/*` returns a 404 (decision 1).
5. The status filter updates the URL query parameter, and an invalid value falls back to "all".
6. At 375px, the navigation becomes a horizontal bar, nothing overflows the viewport, and tables scroll inside their panels.
7. No hardcoded hex values in components.
8. Exactly one `<h1>` per admin page.
9. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass.

## Checks to run

From the project root:

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`
4. `npm run dev`. Open `http://localhost:3000/admin`, then the three section pages, at 1280px and 375px. Compare each against its reference screen.
5. Run `npm run build && npm run start`. Confirm `/admin` returns 404 in production (decision 1).

Report exact command output. Do not claim a check passed unless it was run.

## Manual test steps (after implementation)

1. Run `npm run dev` and open `http://localhost:3000/admin`.
2. Confirm the sidebar has the logo, "ADMIN CONSOLE", and four items. Overview is active. The top bar shows "Administration" and the ADMIN badge.
3. Confirm the three overview cards and the "Requests unavailable" state in "Recent requests".
4. Click Student Requests. Confirm the active state moves, the title and subtitle match the reference, and the filter shows "All requests".
5. Open `/admin/students?status=pending`. Confirm the filter shows Pending and the table still shows the empty state.
6. Open `/admin/students?status=bogus`. Confirm the filter falls back to All requests.
7. Repeat for `/admin/clubs` and `/admin/events`.
8. Resize to 375px. Confirm the navigation is horizontal and nothing overflows.
9. In a production build, open `/admin` and confirm a 404 page.

## Open questions for approval

1. **Access before Clerk and Supabase:** Proceed with the development-only preview and the production 404 gate (recommended), or wait until Clerk and Supabase are set up first?
2. **Sidebar logo:** Use the HF mark (recommended, matches the landing page) or the red-bar "HackForge" lockup from the reference?
3. **Details action:** Keep it disabled in this task and build the approve and reject detail view as a separate prompt (recommended)?
4. **Status filter options:** All requests, Pending, Approved, Rejected (recommended)?
5. **Overview counts:** Keep the reference (no counts) and add real counts with the data prompt (recommended)?
6. **Mobile navigation:** Horizontal bar under 768px (recommended)?

I prepared the implementation prompt at prompts/admin-dashboard.md. Is this good to execute?
