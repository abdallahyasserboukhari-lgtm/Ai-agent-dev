# Prompt: Implement the HackForge Design System (v1.0)

## Goal

Implement the HackForge design system shown in the supplied reference board (Brand, Typography, UI Elements, Colors, Icons, Event Card Example, Spacing, Grid, Shadows, Border Radius, Footer) as reusable tokens and components in this Next.js app, and show it in use on the existing pages.

This prompt covers the design system foundation only. It does not add product features (auth flows, dashboards, event registration, teams).

## Skills read

- `frontend-design` (read; applied for typography scale, restraint, focus states, reduced motion, and copy style)
- Next.js docs in `node_modules/next/dist/docs/` (required by `AGENTS.md`; to be read before writing code, specifically: `next/font`, App Router metadata, and `next/image`)
- Tailwind CSS v4 docs for the installed `tailwindcss@4.3.3` (`@theme` tokens)

Not used: `clerk`, `supabase`, `ai-sdk`, `migrate-ai-sdk-v6-to-v7` (no auth, data, or AI work in this task).

## Existing code inspected

- `app/layout.tsx`: loads Geist and Geist Mono via `next/font/google`; metadata still reads "Create Next App".
- `app/globals.css`: Tailwind v4 import, default `--background` / `--foreground` variables, Arial body font, dark mode via `prefers-color-scheme`.
- `app/page.tsx`: default create-next-app page using zinc colors and Next.js/Vercel links.
- `next.config.ts`: `cacheComponents: true`, `experimental.agentFeedback: true`, Turbopack rule for `*.css` with `@tailwindcss/turbopack`.
- `package.json`: scripts are `dev`, `build`, `start`, `lint`. **There is no `typecheck` script.** Only `tsc --noEmit` can be run directly (see checks).
- `public/`: only default SVGs (`next.svg`, `vercel.svg`, etc.). No HackForge logo asset exists.
- No `prompts/` folder existed before this file.

## Visual interpretation of the reference board

**Palette (from "Colors"):**

| Token | Name | HEX |
| --- | --- | --- |
| `--color-near-black` | Near Black | `#0B0809` |
| `--color-dark-burgundy` | Dark Burgundy | `#2D1213` |
| `--color-crimson-red` | Crimson Red | `#E02838` |
| `--color-warm-off-white` | Warm Off-White | `#F1F0EA` |
| `--color-pure-white` | Pure White | `#FEFEFE` |
| `--color-muted-gray` | Muted Gray | `#6B6769` |
| `--color-cobalt-accent` | Cobalt Accent | `#334CEE` |

The dominant look is dark (Near Black backgrounds, with Crimson Red as the primary action and brand accent). Light surfaces use Warm Off-White. Cobalt is a secondary accent, used for tags like "HACKATHON".

**Typography (from "Typography"):**

- Display: a heavy, condensed, uppercase-friendly grotesk for H1 and H2 headlines (e.g., "BUILD IDEAS. FIND YOUR PEOPLE."). Exact face to be confirmed (see decisions).
- Body: **Inter** (Regular, Medium, Semibold, ExtraBold per the scale).
- Type scale:

| Style | Size | Weight |
| --- | --- | --- |
| H1 | 64px | ExtraBold |
| H2 | 40px | Bold |
| H3 | 24px | Semibold |
| H4 | 18px | Semibold |
| Body | 16px | Regular |
| Body Small | 14px | Regular |
| Caption | 12px | Medium |

**Spacing:** 4px base unit. Scale shown: 4, 8, 12, 16, 24, 32, 48, 64px.

**Grid:** 1280px container width, 12 columns, 24px gutter, 24px margins.

**Shadows:**
- Small: `0px 1px 2px rgba(0,0,0,0.1)`
- Medium: `0px 4px 12px rgba(0,0,0,0.15)`
- Strong: `0px 12px 24px rgba(0,0,0,0.2)`

**Border radius:** Small 4px, Medium 8px, Large 12px.

**UI elements:**
- Buttons: Primary (Crimson Red fill, white text, arrow icon), Secondary (Warm Off-White fill, dark text), Outline (white border, white text). Pill-free, 8px-range radius is assumed from the board's rounded rectangles; confirm in decisions.
- Nav link: text links with an underline/indicator on the active item in Crimson Red.
- Date chip: calendar icon with text, muted surface.
- Status labels: dot + text. Upcoming = Crimson Red dot, Open = green dot, Closed = gray dot.
- Search input: dark surface, search icon, placeholder "Search events...".

**Icons:** 24px line icons, single stroke: calendar, users, university/building, trophy, map pin, arrow right, search, bookmark, bell, code `</>`, external link, menu.

**Brand:**
- Logo mark "HF" in Crimson Red, slanted/angular letterforms.
- Wordmark "HackForge" in white.
- Tagline: "Build. Collaborate. Innovate."
- Footer bar: mark + wordmark, "Design System v1.0", nav links (Events, Clubs, Teams, About), tagline in Crimson Red.

**Event card example:** Image on the left with rounded corners, dark-red overlay tone. Right side: Cobalt "HACKATHON" tag, large display title "MIDNIGHT BUILD", subtitle "Build. Compete. Innovate.", meta row with date and location ("Online"), and a "Register →" link in Crimson Red.

## Decisions and assumptions

Proposed, pending approval (see questions at the end):

1. **Palette source:** `AGENTS.md` lists a different palette (Evergreen `#07240F`, Electric Sapphire `#405FFA`, Strong Cyan `#09BBC8`, Frozen Water `#D9FCED`, Twilight Indigo `#3B3664`). This prompt uses the **reference board palette**, because it is the newer and more specific brief. The `AGENTS.md` palette must be retired or confirmed as superseded.
2. **Font:** Inter for body (from the board). The display face is not named on the board. Proposal: a condensed heavy grotesk from Google Fonts (e.g., Barlow Condensed ExtraBold) via `next/font/google`.
3. **Logo:** no vector logo file was supplied. Proposal: build an inline SVG "HF" mark as a React component (`components/brand/logo.tsx`), approximated from the board. Replace later if an official asset is provided.
4. **Icons:** proposal is to use `lucide-react` (line icons closest to the board). This adds one dependency; approval required by `AGENTS.md` section 6 ("Do not change ... major dependencies without approval"). Alternative: hand-written inline SVGs with no new dependency.
5. **Scope of the showcase:** the homepage (`app/page.tsx`) is replaced with the HackForge landing-page shell using the design system (brand header, hero with the display headline, primary/secondary buttons, nav, footer). A separate `/design-system` route shows every token and component from the board for reference. Event card uses the image from the board as a placeholder asset; the image cannot be copied from the reference, so a neutral dark placeholder is used unless the user supplies a photo.
6. **Dark theme:** the board is dark-first. Proposal: dark as the default look for the whole app; no light/dark toggle. Warm Off-White and Pure White are used for light surfaces (e.g., the secondary button and the footer/section backgrounds where the board uses them).
7. **Shared metadata:** update `metadata.title` and `description` from "Create Next App" to HackForge. Needed for a coherent design, and small.
8. **No auth, data, or fake stats.** Event card content in the showcase is design sample content, clearly labelled as sample data in the `/design-system` route only, and not presented as a real event. The landing page must not show fake statistics or testimonials (`AGENTS.md` section 1.1).

## Files likely to change

- `app/globals.css`: `@theme` tokens (colors, fonts, radius, shadows, spacing), base body styles, focus ring, reduced-motion rule.
- `app/layout.tsx`: font loading (Inter + display face), `<html>` classes, metadata.
- `app/page.tsx`: landing page shell using the design system.
- `app/design-system/page.tsx` (new): token and component showcase.
- `components/ui/button.tsx` (new): Primary, Secondary, Outline variants.
- `components/ui/nav-link.tsx` (new), `components/ui/status-label.tsx` (new), `components/ui/date-chip.tsx` (new), `components/ui/search-input.tsx` (new), `components/ui/event-card.tsx` (new).
- `components/brand/logo.tsx` (new): HF mark and wordmark.
- `components/layout/site-footer.tsx` and `site-header.tsx` (new), used by the landing page.
- `components/icons/*` or `lucide-react` imports, depending on decision 4.
- `public/`: optional placeholder image for the event card.
- `package.json` / `package-lock.json`: only if decision 4 chooses `lucide-react`.

No changes to `next.config.ts`, `tsconfig.json`, or `eslint.config.mjs`.

## Implementation requirements

- Define every token once in `app/globals.css` under `@theme`, and use Tailwind utilities that reference them (e.g., `bg-crimson-red`, `text-muted-gray`, `rounded-md`, `shadow-md`). No hardcoded hex values in components.
- Remove the `prefers-color-scheme` variables from `globals.css`. The design is dark-first.
- Typography utilities for H1–H4, Body, Body Small, and Caption that match the scale table. Display headings use the display face; everything else uses Inter.
- Components are Server Components by default. Only components with interaction (search input state, nav active state if client-driven) get `"use client"`. Prefer the static `active` prop over client routing for the showcase.
- Keep components small and typed with explicit props. No `any`.
- Buttons and links are real `<button>` / `<a>` (with `href`), with visible focus rings (`focus-visible`).
- Icons are decorative (`aria-hidden`) unless they carry meaning; then they get an accessible label.
- Images use `next/image` with explicit `width`/`height` or `fill` and meaningful `alt` text.
- Respect `prefers-reduced-motion` for any transition. Do not add scattered entrance animations.
- Copy is sentence case, plain, and matches the product (no invented statistics, no "AI" claims). The landing page explains HackForge in one or two short sentences: it helps students and university clubs discover, organize, and join hackathons.
- Grid: content container is `max-width: 1280px` with 24px side margins; 12-column grid with 24px gutter in the showcase.
- Navigation items link only to pages that exist. Events, Clubs, Teams, and About must not be dead links: either link to a real route or render as non-link text and mention that in the report. Decision needed (see questions).
- Log in / Sign up buttons are **not** wired in this task (Clerk is out of scope here). They should be visibly present but must not create fake auth behavior. Use `disabled` with a visible note, or omit them until the auth task; decision needed.

## Security requirements

- No secrets, no environment variables, no server actions, no database access in this task.
- No third-party scripts or embedded external images.

## Responsiveness

- Mobile (375px): single column. Nav collapses to a menu button using the menu icon. Display H1 scales down (e.g., 40px) while keeping hierarchy.
- Tablet (768px): two-column hero where space allows.
- Desktop (1280px+): full 12-column grid, H1 at 64px, header nav inline.

## Accessibility

- Text contrast: Crimson Red on Near Black and white on Near Black pass WCAG AA for normal text. Muted Gray on Near Black (`#6B6769` on `#0B0809`) is around 3.6:1 and must only be used for non-essential or large text. Verify with a contrast check and adjust usage, not the palette.
- Visible `:focus-visible` ring on every interactive element.
- One `<h1>` per page. Landmarks: `<header>`, `<main>`, `<footer>`.
- Respect `prefers-reduced-motion`.

## Acceptance criteria

1. Every color, font size, weight, spacing step, radius, and shadow from the reference board exists as a named token in `app/globals.css`.
2. `/` renders the HackForge header, hero, primary and secondary buttons, and footer using only design-system tokens.
3. `/design-system` shows all sections of the board: brand, typography scale, colors, icons, UI elements, event card, spacing, grid, shadows, radius, and footer.
4. The app has no leftover "Create Next App" metadata or default Next.js/Vercel template links.
5. Layout matches the board proportions at 1280px and stacks cleanly at 375px with no horizontal scrolling.
6. No hardcoded hex values in component files.
7. `npm run lint` passes. `tsc --noEmit` passes. `npm run build` passes.
8. Dark theme is consistent on all pages.

## Checks to run

From the project root:

1. `npx tsc --noEmit` (no `typecheck` script exists in `package.json`; propose adding one only if the user approves).
2. `npm run lint`
3. `npm run build`
4. `npm run dev` and open `http://localhost:3000` and `http://localhost:3000/design-system` at 375px and 1280px widths. Check keyboard tab order and focus rings.
5. Contrast check of text colors against backgrounds (tool or manual calculation).

Report exact command output. Do not claim a check passed unless it was run.

## Manual test steps (after implementation)

1. Run `npm run dev`. Open `http://localhost:3000`.
2. At desktop width, confirm the header shows the HF mark, "HackForge" wordmark, nav items, and Log in / Sign up actions. Confirm the H1 is the display face at large size with the last phrase in Crimson Red.
3. Resize to 375px. Confirm the nav collapses into a menu button and nothing scrolls horizontally.
4. Press Tab from the top of the page. Confirm each link and button shows a visible focus ring.
5. Open `http://localhost:3000/design-system`. Check that the colors, type scale, icons, buttons, status labels, search input, event card, spacing scale, grid, shadows, and radius match the reference board.
6. Confirm the browser tab title reads "HackForge".

## Open questions for approval

1. **Palette:** use the reference board palette (Near Black, Crimson Red, Cobalt, etc.) and retire the palette listed in `AGENTS.md`? (Recommended: yes.)
2. **Display typeface:** which face should be used for headlines? Recommended: Barlow Condensed (ExtraBold), loaded with `next/font/google`.
3. **Icons:** add `lucide-react` (one dependency), or use inline SVGs with no new dependency? Recommended: `lucide-react`.
4. **Logo:** approve an approximated inline SVG "HF" mark, or will you supply the official logo file?
5. **Scope of the homepage:** replace the default homepage with the design-system landing shell (recommended), or keep the default page and only add `/design-system`?
6. **Nav links** (Events, Clubs, Teams, About) before those routes exist: render as non-link text, or link to placeholder pages? Recommended: non-link until those routes are built.
7. **Log in / Sign up buttons:** show them disabled with a "coming soon" note until Clerk is set up, or hide them? Recommended: show disabled.
8. **Event card image:** use a neutral dark placeholder, or will you provide a photo?
