# Clarifin — Design System
> serif analytics on warm paper

**Theme:** System, Light or Dark. System follows `prefers-color-scheme`. The header's theme switch cycles System → Light → Dark; Light or Dark is saved in `localStorage` as `theme` and set as `data-theme` on `<html>` by an inline script before the first paint, so the page never flashes the wrong theme.

Adapted from a style reference of Steep's marketing site. Measurements are normalized; roles and recommendations are interpreted. The dark palette, the accessibility rules and the responsive rules are Clarifin's own.

Clarifin renders financial analysis as editorial — serif headlines float over a near-monochrome canvas while a single warm peach accent punctuates an otherwise achromatic system. The page reads like a product magazine spread: oversized display type with one italic phrase, generous breathing room, large soft-edged cards at 24px radius, and pill-shaped controls that sit flat against the surface. Components feel quiet and weightless — shadows are barely-there, borders are hairline, and color is rationed to functional emphasis (one peach callout card). Product surfaces are presented as floating artifacts around the headline, not nested in a dashboard shell.

## Colors

Tokens are named by role, not by color, so one name carries a light and a dark value. Code uses the token, never a hex value.

| Token | Light | Dark | Role |
|---|---|---|---|
| `canvas` | `#ffffff` | `#111214` | Page background |
| `fog` | `#fafafb` | `#16171a` | Alternating section bands, one quiet step off the canvas |
| `mist` | `#f2f2f3` | `#1d1e22` | Neutral cards, nested content |
| `line` | `#ececec` | `#2a2b30` | Hairline borders and dividers |
| `ink` | `#17191c` | `#ececed` | Text and headings; the filled pill's background |
| `on-ink` | `#ffffff` | `#111214` | Text on an `ink` surface |
| `muted` | `#666a74` | `#9a9ea8` | Secondary text, captions, tags, footer |
| `accent` | `#fbe1d1` | `#3a2219` | The peach card surface; at most once per page |
| `on-accent` | `#5d2a1a` | `#fbe1d1` | Text and strokes on the `accent` surface |

In dark mode the accent pair swaps roles: a deep brown surface with peach text, like the light pair inverted.

Contrast (WCAG AA needs 4.5:1 for body text):

| Pair | Light | Dark |
|---|---|---|
| `ink` on `canvas` | 17.6:1 | 15.9:1 |
| `muted` on `canvas` | 5.4:1 | 7.0:1 |
| `muted` on `mist` | 4.8:1 | 6.3:1 |
| `on-accent` on `accent` | 9.3:1 | 11.8:1 |

The reference's lighter grays (`#777b86`, `#979799`, `#a3a6af`) fail AA for text at body sizes, so they are not used.

## Typography

| Family | Token | Role | Weights |
|---|---|---|---|
| **Source Serif 4** (Google Fonts, variable, with italic) | `font-display` | Headings only (`h1`, `h2`) | 400 only, at every size |
| **Inter** (Google Fonts, variable) | `font-sans`, the default | Body, UI, navigation, subheads | 400, 430, 450, 480, 500 |

The reference used Signifier and Söhne, which need a paid license; these are the free substitutes it named. Both load through `next/font`, which serves them from our own origin. Half-step weights work because Inter is a variable font: `font-[450]`.

### Type scale

| Token | Size | Line height | Letter spacing | Family | Use |
|---|---|---|---|---|---|
| `text-caption` | 15px | 1.5 | 0 | sans | Captions, tags, footer |
| `text-body` | 17px | 1.35 | 0 | sans | Body text |
| `text-body-lg` | 20px | 1.35 | 0 | sans | Lead paragraph |
| `text-subheading` | 22px | 1.5 | 0 | sans | Card titles |
| `text-heading-sm` | 26px | 1.18 | -0.009em | sans | Small subheads |
| `text-heading-xs` | 32px | 1.25 | -0.01em | serif | `h2` below `md` |
| `text-heading` | 44px | 1.3 | -0.015em | serif | `h2`; `h1` below `md` |
| `text-heading-lg` | 64px | 1.3 | -0.015em | serif | `h1` from `md` |
| `text-display` | 90px | 1.3 | -0.025em | serif | `h1` from `lg` |

Sizes are written in `rem` in code (17px = 1.0625rem), so a visitor's larger browser font size scales the whole page.

### Responsive headings

- `h1`: `text-heading md:text-heading-lg lg:text-display`. At 90px, "Clarifin" alone is about 360px wide, wider than a 375px phone minus its padding.
- `h2`: `text-heading-xs md:text-heading`.

## Spacing and shapes

The base unit is 4px, which is Tailwind's own spacing unit, so Tailwind's defaults are used unchanged: `p-5` is 20px, `gap-20` is 80px.

| Element | Value | Tailwind |
|---|---|---|
| Page max width | 1200px | `max-w-page` |
| Section gap | 80px, 64px below `md` | `py-16 md:py-20` |
| Card padding | 20px–40px | `p-5` to `p-10` |
| Element gap | 8px | `gap-2` |
| Cards | 24px radius | `rounded-3xl` |
| Floating artifacts | 20px radius | `rounded-artifact` |
| Inputs, small cards | 16px radius | `rounded-2xl` |
| Images | 12px radius | `rounded-xl` |
| Buttons | fully rounded | `rounded-full` |

## Components

### Pill Button — Filled
**Role:** Primary call to action (Sign in with Google)

`bg-ink text-on-ink rounded-full`, padding 12px 20px, Inter 16px weight 400. No shadow. It reads as a solid lozenge: near-black in light mode, near-white in dark mode. In the header it is the small size: `px-4 py-2 text-sm`.

### Pill Button — Ghost
**Role:** Secondary action beside a filled primary, when the page has one

Transparent background, `text-ink`, 1px `ink` border, `rounded-full`, same padding as the filled pill, so the two read as a matched pair on one baseline.

### Text Link with Arrow
**Role:** Inline navigation and section transitions (Learn more →)

No background or border, `text-ink`, Inter 16px weight 400. The arrow (→) is part of the label. Underline on hover only.

### Nav Link
**Role:** Top navigation items

No background or border, `text-ink`, Inter 16px weight 400. Sits in a transparent top bar with the logo left and the sign-in action right.

### Neutral Card
**Role:** Feature blocks and content containers

`bg-mist rounded-3xl`, no shadow, no border, padding 32px 20px. Title in `text-subheading` weight 500, body in `text-body`.

### Accent Card
**Role:** The page's one editorial callout

`bg-accent text-on-accent rounded-3xl`, no shadow, no border, padding 40px. Use at most once per page, on a `canvas` or `fog` background.

### Floating Product Artifact
**Role:** Fragments of Clarifin's own screens around the hero or a section

Light: `canvas` surface, `rounded-artifact`, shadow `0 0 0 1px rgba(4,23,43,0.05), 0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)`. Dark: `mist` surface and a 1px `line` border instead of the shadow, which does not read on a dark canvas. The only elevated element in the system.

### Stat Card
**Role:** One figure from the API

Artifact surface, the figure in Inter 20px weight 500 `text-ink`, its label in `text-caption text-muted`. The figure is shown exactly as the API returns it, formatted with `Intl.NumberFormat`; the browser never computes a delta or a ratio. No axes, no gridlines.

### Tag
**Role:** Section or content labels

No background, no border, `text-caption text-muted`. Typographic, not a badge.

### Icon Button
**Role:** An action shown only as an icon (the theme switch)

`size-10 rounded-full text-ink hover:bg-mist`, the icon at `size-5`. Its `aria-label` names the action and the current state ("Switch theme (current: dark)").

### Account Corner
**Role:** The right end of the header: who is signed in

Three states, in the same spot:

- **Checking:** while `/me` loads, a `bg-mist` pill the size of the Sign in pill (`h-9 w-20`), named "Checking sign-in" for screen readers. A signed-in person never sees "Sign in" flash.
- **Signed out**, or `/me` failed: the small filled pill "Sign in".
- **Signed in:** a small ghost pill "Sign out", then the person's Google profile photo on the far right, 32px and fully round. Without a photo, or when it fails to load, the Lucide `CircleUser` icon takes its place. The email and the role never show on screen; the email is only in the photo's accessible name ("Signed in as …").

If sign-out fails, a caption opens below the header's right edge: `rounded-2xl border border-line bg-canvas p-3 text-caption`, `role="alert"`.

### Notice
**Role:** A message about something that just happened, at the top of the page (a refused sign-in)

`rounded-2xl border border-line bg-fog px-4 py-3`, `role="alert"`, the text left and a small "Dismiss" text button right. Dismissing hides it for this visit and leaves the URL as it is.

### Status Page
**Role:** The error and not-found pages

Laid out like a short hero: a centered `h1`, one `text-body-lg text-muted` sentence, and one filled pill ("Try again" or "Back to the home page").

## Accessibility

- Every interactive element shows a focus ring on keyboard focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`.
- Text pairs meet WCAG AA in both themes (see Contrast).
- Every animation is off under `prefers-reduced-motion: reduce` (see Motion).
- Decorative graphics carry `aria-hidden="true"`; Lucide icons get it by default.

## Icons

Lucide (`lucide-react`), outline only, `strokeWidth={1.5}`. `size-5` inside buttons, `size-6` to `size-8` on cards and callouts. An icon that carries meaning on its own gets `role="img"` and an `aria-label`.

## Motion

Motion explains structure; it never decorates. All of it lives in `globals.css` as `@utility` classes wrapped in `@media (prefers-reduced-motion: no-preference)`, so reduced motion turns it off without extra code.

| Name | Where | What it does |
|---|---|---|
| Step wave (`step-light`, `step-progress`) | How it works | The six steps light up in turn (`accent` surface, lifted 4px) on a 6s loop, with a progress bar that fills and fades. Each step starts 0.5s after the previous one. |
| Scroll-in cards (`card-in`) | What's in a report | Cards rise and turn upright as they scroll into view, driven by `animation-timeline: view()`. Browsers without scroll timelines show them still. |
| Hover tilt (`TiltCard`) | Report cards | A card leans toward the mouse, at most 10°, and settles on leave. Mouse only: touch and reduced motion keep it still. |

## Do's and Don'ts

### Do
- Use Source Serif 4 weight 400 for every `h1` and `h2`, with one italicized phrase in the hero headline.
- Keep the accent card to one per page, for editorial emphasis.
- Use `rounded-full` on buttons and `rounded-3xl` on content cards; these are the two structural radii.
- When a secondary action exists, place it as a ghost pill on the same row as the filled pill; a filled pill on its own is fine.
- Reach for Inter's half-step weights (430, 450, 480) for body hierarchy before weight 500.
- Use 80px between sections (64px on phones) and let the page breathe.

### Don't
- Don't use a hex value in a component; use the token, so dark mode follows.
- Don't add chromatic colors beyond the accent pair. The system is intentionally almost achromatic.
- Don't use bold or semibold Source Serif 4.
- Don't shadow cards; only floating artifacts are elevated.
- Don't use a radius below 16px on cards or below fully rounded on buttons.
- Don't underline inline links at rest; the arrow carries the affordance.
- Don't use `on-accent` outside the accent card.

## Surfaces

| Level | Token | Purpose |
|---|---|---|
| 0 | `canvas` | Default page background |
| 1 | `mist` | Neutral cards, nested content |
| 2 | `fog` | Alternating section bands |
| 3 | `accent` | The one editorial callout |
| 4 | `canvas` + shadow (light), `mist` + `line` border (dark) | Floating product artifacts |

## Imagery

Product-first, not lifestyle: floating fragments of Clarifin's own screens around editorial headlines. No photography, no illustration, no abstract graphics. The one photograph is the signed-in person's own Google profile photo in the Account Corner. Whether a 3D hero scene joins this system is decided once the first UI exists; until then the hero is text only.

## Layout

The page is a centered column, at most 1200px wide, with 24px side padding (16px on phones). The hero is a centered oversized serif headline with a subhead and the call-to-action pill. Sections alternate between `canvas` and `fog` to create rhythm without strong contrast. Feature sections use a two-column layout from `md` and one column below it. Navigation is a single sticky top bar on `canvas` with a hairline `line` border below it: the logo left, the theme switch and the Account Corner right. Nothing scrolls sideways at 375px.

## Tailwind v4 setup

`src/app/globals.css` holds the tokens. Each color is one variable on `:root` written as `light-dark(<light>, <dark>)`, and mapped into Tailwind with `@theme inline` so utilities follow the active value. `light-dark()` picks a side from `color-scheme`: `light dark` follows the system, and the theme switch's `data-theme` pins one side. No `dark:` variant is needed anywhere. `--font-source-serif` and `--font-inter` come from `next/font` in `src/app/layout.tsx`.

```css
@import "tailwindcss";

:root {
  color-scheme: light dark;

  --canvas: light-dark(#ffffff, #111214);
  --fog: light-dark(#fafafb, #16171a);
  --mist: light-dark(#f2f2f3, #1d1e22);
  --line: light-dark(#ececec, #2a2b30);
  --ink: light-dark(#17191c, #ececed);
  --on-ink: light-dark(#ffffff, #111214);
  --muted: light-dark(#666a74, #9a9ea8);
  --accent: light-dark(#fbe1d1, #3a2219);
  --on-accent: light-dark(#5d2a1a, #fbe1d1);
}

:root[data-theme="light"] {
  color-scheme: light;
}

:root[data-theme="dark"] {
  color-scheme: dark;
}

@theme inline {
  --color-canvas: var(--canvas);
  --color-fog: var(--fog);
  --color-mist: var(--mist);
  --color-line: var(--line);
  --color-ink: var(--ink);
  --color-on-ink: var(--on-ink);
  --color-muted: var(--muted);
  --color-accent: var(--accent);
  --color-on-accent: var(--on-accent);

  --font-display: var(--font-source-serif);
  --font-sans: var(--font-inter);
}

@theme {
  --text-caption: 0.9375rem;
  --text-caption--line-height: 1.5;
  --text-body: 1.0625rem;
  --text-body--line-height: 1.35;
  --text-body-lg: 1.25rem;
  --text-body-lg--line-height: 1.35;
  --text-subheading: 1.375rem;
  --text-subheading--line-height: 1.5;
  --text-heading-sm: 1.625rem;
  --text-heading-sm--line-height: 1.18;
  --text-heading-sm--letter-spacing: -0.009em;
  --text-heading-xs: 2rem;
  --text-heading-xs--line-height: 1.25;
  --text-heading-xs--letter-spacing: -0.01em;
  --text-heading: 2.75rem;
  --text-heading--line-height: 1.3;
  --text-heading--letter-spacing: -0.015em;
  --text-heading-lg: 4rem;
  --text-heading-lg--line-height: 1.3;
  --text-heading-lg--letter-spacing: -0.015em;
  --text-display: 5.625rem;
  --text-display--line-height: 1.3;
  --text-display--letter-spacing: -0.025em;

  --container-page: 75rem;
  --radius-artifact: 1.25rem;
}
```
