# Prompt: Public Landing Page (Home Page) UI

## Goal

Implement the public home page at `/` to match the supplied landing-page mockup: header, hero, "how it works", featured events, call-to-action banner, and footer. This task covers the visual structure and layout only. It does not add authentication, event data, registration, or any dashboard.

Per `AGENTS.md` section 1.1, the page must introduce HackForge, explain that it helps students and university clubs discover, organize, and join hackathons, provide Sign up and Log in actions, and provide a clear way to explore events. It must stay focused and must not become a dashboard.

## Skills read

- `frontend-design` (read in this session). Applied for: a single memorable hero moment, restrained motion, one red accent per section, and plain action copy.
- Next.js docs in `node_modules/next/dist/docs/` (required by `AGENTS.md`). To be re-read before coding: App Router `page.tsx`, `next/image`, and `next/font`.
- Tailwind CSS v4 (`tailwindcss@4.3.3`) for `@theme` tokens already defined in `app/globals.css`.

Not used in this task: `clerk`, `supabase`, `supabase-postgres-best-practices`, `ai-sdk`, `migrate-ai-sdk-v6-to-v7`. No auth, database, or AI work is included.

## Existing code inspected

- `app/page.tsx`: currently renders the design-system board (set in the previous round). It must be replaced with the landing page.
- `app/design-system/page.tsx`: renders `DesignSystemBoard` from `components/design-system/design-system-board.tsx`. Leave it unchanged.
- `app/globals.css`: design tokens (`--color-near-black`, `--color-dark-burgundy`, `--color-crimson-red`, `--color-warm-off-white`, `--color-pure-white`, `--color-muted-gray`, `--color-cobalt-accent`), `text-h1`–`text-h4`, `text-caption` utilities, focus ring, reduced-motion rule.
- `app/layout.tsx`: Inter and Barlow Condensed via `next/font/google`, metadata already set to HackForge.
- `components/brand/logo.tsx`: `LogoMark` (approximate HF mark) and `LogoLockup`.
- `components/ui/button.tsx`, `nav-link.tsx`, `date-chip.tsx`, `status-label.tsx`, `search-input.tsx`, `event-card.tsx`: shared UI primitives from the design-system round.
- `components/layout/site-header.tsx` and `site-footer.tsx`: rebuilt in the previous round to match the mockup header/footer. Review before reuse.
- `components/landing/hero.tsx`, `how-it-works.tsx`, `featured-events.tsx`, `cta-banner.tsx`: created in the previous round without an approved prompt. Treat as a draft. Reuse only what this prompt approves.
- `public/`: default Next.js SVGs only. No HackForge logo file and no photos exist yet.
- `package.json`: scripts `dev`, `build`, `start`, `lint`. No `typecheck` script; run `npx tsc --noEmit`.
- `lucide-react` is installed (approved in the design-system round).

## Visual interpretation of the mockup

Dark-first layout. Near-black background with a crimson diagonal stripe and crimson light glow in the hero. Content width: 1280px max, 24px side padding on mobile.

**Header**
- Left: HF mark (Crimson Red), "HackForge" wordmark in white, vertical divider.
- Right: small nav links (Events, Clubs, Teams, About) and an outline pill "Login / Sign Up".
- Mobile: nav collapses into a menu button.

**Hero (full width, tallest section)**
- Eyebrow: short red rule followed by "THE ULTIMATE HACKATHON PLATFORM" in small uppercase caption text.
- Headline in Barlow Condensed ExtraBold, uppercase, four lines: "BUILD IDEAS." / "FIND YOUR" / "PEOPLE." (Crimson Red) / "MAKE IT HAPPEN." Desktop size around 80–90px line height ~0.95. Mobile size around 44px.
- Body copy: "Discover hackathons, connect with students, and turn ideas into projects." (Inter, 18px, Warm Off-White at ~90%).
- Two buttons: primary Crimson Red pill "Explore Events →", outline pill "Join HackForge".
- Right side (desktop ~60% width): a photo of a large hackathon stage with a dark gradient fading into the left text area. Mockup shows a real photo; see decision 1.

**How it works**
- Eyebrow "HOW IT WORKS".
- Left: large headline "THREE MOVES." with a Crimson Red period, stacked on two lines.
- Vertical divider line.
- Three columns, each with an icon tile (48–64px rounded square, dark surface, 1px border), a Crimson Red number "01", "02", "03", a Barlow Condensed title "DISCOVER", "TEAM UP", "BUILD", and one short line of Body Small copy.

**Featured events**
- Eyebrow "FEATURED EVENTS" (see decision 4 on the "04 /" prefix).
- Headline "COMING UP." with Crimson Red "UP.".
- Top right: text link "View all events →".
- Three cards in a row (stacked on mobile). Each card: rounded 12px, 1px border, image at top (16:10), date row with calendar icon, Barlow Condensed title, one line of Body Small description, and a right-aligned "Register →" link with a Crimson Red underline.

**Call-to-action banner**
- Full content width, rounded 12px, 1px border.
- Background: diagonal gradient from near-black at left to Crimson Red at bottom-right with a diagonal stripe, similar to the mockup.
- Left: large HF watermark (low-contrast Crimson Red).
- Headline "YOUR IDEAS. / OUR PLATFORM." with "PLATFORM." in Crimson Red.
- Vertical divider, body copy "Join HackForge today and be part of a vibrant community of students, developers and innovators.", and a white pill "Get Started →".

**Footer**
- Full-width divider line above.
- Logo lockup, vertical divider, nav links (Events, Clubs, Teams, About), and the right-aligned Crimson Red tagline "Build. Collaborate. Innovate."

## Typography

- Display: Barlow Condensed (`font-display`), weights 700 and 800, uppercase for headlines.
- Body and UI: Inter (`font-sans`).
- Hero headline: 80–90px desktop, 44px mobile, leading 0.95.
- Section headlines: 64–80px desktop, 48px mobile.
- Card titles: 28px.
- Body: 16px, card description 14px, captions 12px uppercase with tracking.

## Colors

Use only design tokens. No hardcoded hex in components.
- Background `near-black`, panels `dark-burgundy` or `near-black` with `pure-white/10` borders.
- Accent `crimson-red` for the eyebrow rule, one word per headline, primary button, register links, and the tagline.
- Text `pure-white` for headings, `warm-off-white` for body.
- `cobalt-accent` is not used in this layout.

## Spacing and layout

- Section vertical rhythm: 96px (py-24) desktop, 64px mobile.
- Grid: 12 columns, 24px gutter, 1280px container.
- Hero: text left (cols 1–7), photo right (cols 6–12, bleeding to the viewport edge).
- How it works: headline column 4 cols, steps 8 cols with three equal columns.
- Event cards: 3 equal columns with 24px gap.

## Responsiveness

- 375px (mobile): single column. Header collapses to a menu button. Headline 44px. How-it-works steps stack. Event cards stack. Footer stacks vertically. No horizontal scrolling.
- 768px (tablet): two-column event cards or three; hero text over a dimmed photo.
- 1280px and above: full layout as described.

## Accessibility

- One `<h1>` (hero headline). Each section has an `<h2>` and `aria-labelledby`.
- Landmarks: `<header>`, `<main>`, `<footer>`, labeled `<nav>` elements.
- Decorative images and watermarks use `aria-hidden` or empty alt text. The hero photo has descriptive alt text.
- Contrast: Crimson Red text is used only at large sizes or with bold weight. Body text is Warm Off-White on near-black.
- Visible focus ring from `globals.css` on all focusable elements.
- Respect `prefers-reduced-motion`. No scroll-triggered animations in this task.

## Decisions and assumptions

These are the defaults proposed for approval (see questions at the end).

1. **Photos:** The hero photo and three event photos are not available. Until supplied, use dark placeholder panels with a red gradient and the HF mark. Final photos go in `public/landing/`, loaded with `next/image`.
2. **Event cards:** `AGENTS.md` section 1.6 and section 19 require real approved event data from Supabase. The three sample cards in the mockup are not real events. Proposed: show a "Featured events" section only when real approved events exist. Until then, show a clearly labeled sample state, or hide the section. This prompt does not implement event loading.
3. **Interactive actions:** Explore Events, Join HackForge, Login / Sign Up, Get Started, Register, and View all events have no destination yet. Proposed: render them as disabled controls with no href, so no dead links are created. Clerk sign-up/sign-in and event pages are separate tasks.
4. **Eyebrow numbering:** The mockup labels the events section "04 / FEATURED EVENTS". The numbering is not a real sequence, so the proposal is to drop the "04 /" prefix.
5. **How it works copy:** Use the mockup copy as written. It reflects the product flows in `AGENTS.md` (discover events, team up, build a project). Edit if the wording should change.
6. **Header nav:** Events, Clubs, Teams, and About render as plain text, not links, because their routes do not exist. About could link to a future `#about` section.
7. **Logo:** The HF mark remains an approximation until the official SVG is supplied.
8. **Current draft:** The previous round's landing components are a draft. This prompt rebuilds them to the approved spec. Unused components should be removed.

## Files likely to change

- `app/page.tsx`: replace the design-system board with the landing page composition.
- `components/layout/site-header.tsx`: header to match the mockup, including the mobile menu.
- `components/layout/site-footer.tsx`: footer to match the mockup.
- `components/landing/hero.tsx`: hero section.
- `components/landing/how-it-works.tsx`: three-step section.
- `components/landing/featured-events.tsx`: events section, driven by a typed prop, not hardcoded inline data. Data source is decision 2.
- `components/landing/cta-banner.tsx`: call-to-action banner.
- `public/landing/` (new): hero and event photos, once supplied.
- `app/globals.css`: only if a new token is required. Prefer existing tokens.

No changes to `app/design-system/`, `next.config.ts`, `package.json` (no new dependencies), or auth/data files.

## Implementation requirements

- Server Components by default. Add `"use client"` only where interaction is needed. The mobile menu uses `<details>` and needs no client code.
- Photos use `next/image` with explicit `width` and `height` or `fill` with a sized parent, and a meaningful `alt` for content images.
- Event data is passed as a typed prop (`FeaturedEvent[]`) with a fixed shape: `id`, `title`, `dateLabel`, `description`, `imageSrc`. No `any`.
- Buttons and links follow the decisions above. No `href="#"` or empty links.
- No hardcoded hex values. Use design tokens.
- No statistics, testimonials, partner logos, or invented claims.
- Copy is sentence case and plain. No filler text.
- Keep the code small. Do not create a separate backend.

## Security requirements

- No secrets, environment variables, server actions, or database access.
- No third-party scripts or external images loaded at runtime. Photos are local files in `public/`.
- No browser-side role, approval, or event-state logic.

## Acceptance criteria

1. `/` renders the header, hero, how-it-works, featured events, call-to-action banner, and footer in the order shown in the mockup.
2. Visual structure matches the mockup at 1280px and 375px. Headline text and copy match exactly, except where decisions change them.
3. No dead links. Every interactive element is either a working internal link or an intentionally disabled control.
4. No fake events, statistics, or testimonials are visible on the page (per decision 2).
5. `/design-system` still renders the design-system board unchanged.
6. Exactly one `<h1>` on the page.
7. Keyboard navigation reaches every interactive element, with a visible focus ring.
8. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass.

## Checks to run

From the project root:

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`
4. `npm run dev`, then open `http://localhost:3000` at 375px and 1280px widths. Check Tab order and focus rings.
5. Open `http://localhost:3000/design-system` and confirm it is unchanged.

Report exact command output. Do not claim a check passed unless it was run.

## Manual test steps (after implementation)

1. Run `npm run dev` and open `http://localhost:3000`.
2. At 1280px: confirm the header (logo, nav, Login / Sign Up), the four-line hero headline with "PEOPLE." in red, the three-step section, the events heading "COMING UP.", the call-to-action banner, and the footer.
3. Resize to 375px: confirm the header menu opens from the menu button, the hero headline is 44px-ish, all sections stack, and no horizontal scrolling happens.
4. Press Tab from the top: confirm each focusable element shows a visible ring. Disabled controls are skipped.
5. Open `http://localhost:3000/design-system`: confirm the board still renders.
6. Confirm the browser tab title is "HackForge".

## Open questions for approval

1. **Photos:** Will you provide the hero photo, the three event photos, and the official HF logo SVG? Or should I keep the dark placeholders until you do?
2. **Event cards:** Use placeholder cards labeled as sample data, hide the events section until approved events exist, or show an empty state? Recommended: hide until events exist, or show a clearly labeled empty state.
3. **Disabled actions:** Keep Explore Events, Join HackForge, Login / Sign Up, Get Started, and Register disabled until Clerk and event pages exist? Recommended: yes.
4. **"04 /" prefix:** Drop it? Recommended: yes.
5. **How it works copy:** Keep the mockup copy as written?
6. **Existing draft:** Rebuild the draft components to this spec? Recommended: yes, and delete anything unused.

I prepared the implementation prompt at prompts/landing-page-ui.md. Is this good to execute?
