# Prompt: Official HF Logo and Hero Section Redesign

## Goal

1. Replace the approximate HF mark with the official HackForge logo, traced exactly from the supplied logo file.
2. Redesign the home page hero section so it matches the supplied reference (the landing-page mockup) as closely as possible. The user has asked for strict visual fidelity.

This prompt covers the logo, the hero, and the header wordmark. It does not change the sections below the hero (how it works, featured events, call to action, footer), except where they use the logo.

## Skills read

- `frontend-design` (read in this session). Applied for: one memorable hero moment, a restrained accent palette, a disciplined type scale, and no decorative effects without purpose.
- Next.js docs in `node_modules/next/dist/docs/` (required by `AGENTS.md`). To be re-read before coding: App Router `page.tsx`, `next/image`, and `next/font`.
- Tailwind CSS v4 docs for `tailwindcss@4.3.3` (`@theme`, `@utility`).

Not used: `clerk`, `supabase`, `supabase-postgres-best-practices`, `ai-sdk`, `migrate-ai-sdk-v6-to-v7`. No auth, data, or AI work is included.

## Existing code inspected

- `components/brand/logo.tsx`: `LogoMark` is a hand-drawn approximation, `LogoLockup` adds the "HackForge" wordmark. Both are used across the site.
- `components/landing/hero.tsx`: current hero. It has a CSS-only red stripe, a radial glow, a watermark mark, the four-line headline, paragraph, and two buttons. It has no photo.
- `components/layout/site-header.tsx`, `site-footer.tsx`: use `LogoLockup`.
- `components/landing/cta-banner.tsx`: uses `LogoMark` as a large watermark.
- `components/design-system/design-system-board.tsx`: uses `LogoLockup` and `LogoMark` in the Brand panel. It must still show the logo correctly.
- `components/ui/event-card.tsx`: uses `LogoMark` on the image placeholder.
- `app/layout.tsx`, `app/globals.css`: fonts are Inter (body) and Barlow Semi Condensed (display, `--font-display`). Tokens: near-black, dark-burgundy, crimson-red, warm-off-white, pure-white, muted-gray, cobalt-accent.
- `public/`: default Next.js SVGs only. No HackForge logo file and no hero photo exist yet.

## Logo specification

The supplied logo is a single solid shape in one red. It is an italic "HF" monogram: the H has slanted stems and a crossbar, and the F shares its right side with the H's right stem. Its top edge runs straight across the F arm, and its bottom edge is flat under the H and F stems.

Trace the outline below exactly. Use the coordinates from the 1024×1024 reference canvas. The outline is one closed polygon, listed clockwise starting from the top-left of the H's left stem:

```
(325,226) (371,226) (320,462) (494,462) (530,295) (621,226) (895,226)
(883,291) (823,335) (671,335) (637,361) (616,462) (789,462) (775,529)
(715,574) (620,574) (585,601) (556,742) (484,797) (423,797) (470,574)
(326,574) (291,601) (262,742) (188,797) (128,797) (235,295)
```

As an SVG path, with the artboard cropped to the shape's bounds:

```
viewBox="128 226 767 571"
d="M325 226 H371 L320 462 H494 L530 295 L621 226 H895 L883 291 L823 335 H671 L637 361 L616 462 H789 L775 529 L715 574 H620 L585 601 L556 742 L484 797 H423 L470 574 H326 L291 601 L262 742 L188 797 H128 L235 295 Z"
```

Implementation requirements for the logo:

- Replace the current `LogoMark` geometry with this path. Keep the `LogoMark` API (`className`), `aria-hidden` for decorative uses, and `fill="currentColor"`.
- The mark uses `text-crimson-red` by default. The reference red is close to the token `#E02838`. Use the design token; do not hardcode the hex.
- Keep the aspect ratio of the shape (about 1.34:1 width to height). Do not stretch it.
- `LogoLockup` shows the mark followed by "HackForge" in Inter bold. The reference header shows a mark, a vertical divider, and the wordmark. Keep the divider in the header only.
- Verify at small sizes (header, about 32px tall) and at large sizes (design-system brand panel, about 56px and above) that the shape stays crisp and the slanted edges stay sharp.

## Visual interpretation of the hero reference

The hero is the first thing visitors see. It must feel bold, dark, and intentional. The reference uses one large photograph of a conference stage as its focal image. Everything else is quiet.

**Layout (desktop, 1280px)**

- Full-width hero, about 680–760px tall, with the header above it.
- Left column, about 45% wide, with the text stack. Text starts at a 24px margin from the container edge.
- Right area, from about 45% to 100% of the width, holds the photo. The photo fills this area and fades into near-black on its left edge with a gradient, so the text stays readable.
- The photo is tinted slightly red in its highlights to match the palette. Do not add a colored overlay that dulls the photo.

**Decorative elements (exactly these, nothing else)**

1. A red diagonal band starting at the top edge, near the horizontal center, and sloping down and to the left, ending about two-thirds of the way down the hero. It is solid crimson at about 80–100% opacity, with a clean edge. It is not a blurred glow.
2. A smaller red diagonal shape in the bottom-right corner of the hero, cut at an angle, overlapping the photo edge.
3. No radial glow, no watermark mark, no floating decorations.

**Eyebrow**

- Short crimson rule (about 40px wide, 2px tall) followed by "THE ULTIMATE HACKATHON PLATFORM" in small uppercase caption text with wide letter spacing, warm off-white.

**Headline**

- Four lines, left-aligned, uppercase:
  1. "BUILD IDEAS." (pure white)
  2. "FIND YOUR" (pure white)
  3. "PEOPLE." (crimson red)
  4. "MAKE IT HAPPEN." (pure white)
- Heavy condensed display face. Measured against the reference at 1280px width: the line "MAKE IT HAPPEN." is about 630px wide, and each line's cap height is about 90px. Line height is tight (about 0.95).
- The headline is the largest element on the page. Nothing else competes with it.
- Mobile (375px): headline about 48px, still four lines, no horizontal overflow.

**Body copy**

- "Discover hackathons, connect with students, and turn ideas into projects." Two lines on desktop, Inter regular, about 20px, warm off-white at about 90% opacity, max width about 440px.

**Buttons**

- "Explore Events →": crimson red pill, white text, about 48px tall, arrow icon.
- "Join HackForge": outline pill, 1px pure-white border, pure-white text, same height.
- Both are disabled controls for now (see decision 3).

**Color and type**

- Background near-black. Crimson red is used only for the eyebrow rule, "PEOPLE.", the diagonal band, the bottom-right shape, and the primary button.
- Headline in Barlow Semi Condensed ExtraBold (or the exact reference font, see decision 2).
- Body and UI in Inter.

## Decisions and assumptions

1. **Hero photo:** The reference uses a photograph that is not available. Options:
   - (A) The user supplies the photo, which is then placed in `public/landing/hero.jpg` and loaded with `next/image`. **Recommended.**
   - (B) Generate an image with the `generate_image` tool. The result is an AI-generated illustration of a conference stage. It must not be presented as a real event or venue. It needs approval before use.
   - (C) Keep a non-photographic stand-in: the red diagonal band, the bottom-right shape, and a dark stage-light panel built only from CSS. The layout still matches, but the photo is missing.
2. **Font:** The reference headline font is not confirmed. The current guess is Barlow Semi Condensed. If the exact name or font files are known, the headline will use them. Otherwise, the implementation matches the measured proportions above.
3. **Disabled actions:** Explore Events and Join HackForge remain disabled until Clerk and event pages exist, as approved in the earlier landing-page prompt.
4. **Logo source:** The traced outline is the source of truth. A future official SVG file replaces the path directly.
5. **Scope:** The hero's dimensions and typography change only the hero. The header and the rest of the page keep their current styles.

## Files likely to change

- `components/brand/logo.tsx`: new `LogoMark` path.
- `components/landing/hero.tsx`: hero redesign.
- `components/layout/site-header.tsx`: only if the wordmark or divider needs adjustment for the new mark.
- `components/landing/cta-banner.tsx`: only if the watermark uses the new mark and needs a size adjustment.
- `app/globals.css`: only if a new token or utility is required for the diagonal shapes. Prefer inline `clip-path` or utility classes.
- `public/landing/hero.jpg` (new): only under decision 1 option A.
- `components/design-system/design-system-board.tsx`: no code change expected. It must still render the logo correctly.

No changes to `app/layout.tsx`, `next.config.ts`, `package.json`, or auth/data files unless decision 2 requires a font change.

## Implementation requirements

- Server Components by default. The hero needs no client code.
- The photo, if used, uses `next/image` with explicit `width` and `height`, or `fill` in a sized parent, and a meaningful `alt` text.
- Decorative shapes use `aria-hidden="true"`.
- Use design tokens only. No hardcoded hex values in components.
- One `<h1>` on the page (the hero headline).
- No statistics, testimonials, or invented claims.
- Respect `prefers-reduced-motion`. The hero has no animation in this task.
- Keep the component small. Do not put the diagonal shapes in a separate client component.

## Security requirements

- No secrets, environment variables, server actions, or database access.
- No external images or scripts loaded at runtime. Any photo lives in `public/`.

## Acceptance criteria

1. The header, hero, design-system brand panel, CTA watermark, and event-card placeholder all render the traced HF shape, with the same proportions as the reference.
2. The hero matches the layout, decorative shapes, eyebrow, headline lines, body copy, and buttons described above, at 1280px and 375px.
3. The "MAKE IT HAPPEN." line measures about 630px wide and each line's cap height is about 90px at 1280px (within about 5%).
4. No horizontal scrolling at 375px.
5. Exactly one `<h1>` on the page.
6. Keyboard navigation reaches every interactive element, with a visible focus ring.
7. `/design-system` renders correctly.
8. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass.

## Checks to run

From the project root:

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`
4. `npm run dev`. Open `http://localhost:3000` at 1280px and 375px. Compare against the reference screenshot side by side.
5. Open `http://localhost:3000/design-system`, and check the Brand panel and event card.

Report exact command output. Do not claim a check passed unless it was run.

## Manual test steps (after implementation)

1. Run `npm run dev` and open `http://localhost:3000`.
2. At 1280px: confirm the header mark matches the supplied logo (heavy italic H and F, flat bottom edge, straight top arm). Confirm the hero eyebrow, four-line headline, "PEOPLE." in red, body copy, and two buttons.
3. Confirm the red diagonal band starts at the top edge near the center and slopes down-left. Confirm the bottom-right shape is visible.
4. Resize to 375px: confirm the headline stays four lines, nothing overflows horizontally, and the header menu button opens the nav.
5. Press Tab from the top: confirm each enabled control shows a visible focus ring. Disabled controls are skipped.
6. Open `/design-system`: confirm the Brand panel shows the new mark, and the event card placeholder shows it too.

## Open questions for approval

1. **Hero photo:** Will you supply the hero stage photo (recommended, option A)? Or should I use the generated image (option B, needs your approval, not presented as a real event), or the CSS-only stand-in (option C)?
2. **Headline font:** Do you know the exact reference font name or have its font files? If not, I'll match the measured proportions with Barlow Semi Condensed.
3. **Disabled actions:** Keep Explore Events and Join HackForge disabled until Clerk and event pages exist? Recommended: yes.

I prepared the implementation prompt at prompts/logo-and-hero.md. Is this good to execute?
