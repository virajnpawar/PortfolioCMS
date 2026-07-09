# Design System

> Data sources: `src/imports/DesignSystem/index.tsx`, `src/imports/DesignSystemDark/index.tsx`
> Generated: 2026-07-06

## Overview

A focused, editorial product design system inspired by Notion's marketing language. Clean serif display headlines contrast against a tight Inter UI stack, giving sections a document-like rhythm on a warm off-white canvas. The single electric-blue primary anchors all CTAs; a vivid sticker-accent palette adds life to illustration bands and decorative chips without polluting the functional color space. A dark variant inverts the canvas to near-black (`#191817`) for hero night-band sections.

---

## Colors

### Brand

- **primary** (`#1e00ff`): Electric blue — primary CTAs, interactive links, active state signal. The only color that ever paints a CTA fill.
- **primary-active** (`#078bff`): Brighter sky blue — pressed / active state of primary buttons.
- **secondary** (`#001896`): Deep indigo — dark hero "night" band background, badge fills.

### Ink (text)

- **ink** (`#000000`): Pure black — all headings and primary body text.
- **ink-secondary** (`#31302e`): Warm near-black — secondary copy, footer prose.
- **ink-muted** (`#615d59`): Warm medium-grey — muted supporting copy, caption labels, section metadata.
- **ink-faint** (`#a39e98`): Warm light-grey — captions, placeholder text; also used as muted-text color in the dark theme.

### Canvas (surfaces)

- **canvas** (`#ffffff`): Pure white — card and panel surfaces.
- **canvas-soft** (`#f6f5f4`): Warm paper — page background canvas (the page default).
- **hairline** (`#e6e6e6`): Light grey — 1px borders, dividers, table rules.

### Dark theme surface

- **surface-dark** (`#191817`): Near-black warm — dark navigation and night-hero section background.

### Sticker Accents (decorative only)

These colors appear exclusively in illustration bands and decorative sticker chips. Do not use them for functional UI states.

- **accent-sky** (`#62aef0`): Sky blue sticker accent.
- **accent-purple** (`#d6b6f6`): Soft lavender sticker accent.
- **accent-pink** (`#ff0098`): Hot pink sticker accent.
- **accent-orange** (`#ff5100`): Vivid orange sticker accent.
- **accent-teal** (`#a100ff`): Electric violet sticker accent. *(Note: named "teal" in source but resolves to violet — preserve original name.)*
- **accent-green** (`#84ff00`): Electric lime sticker accent.
- **accent-brown** (`#ffe100`): Electric yellow sticker accent. *(Note: named "brown" in source but resolves to yellow — preserve original name.)*

### Semantic link color

- **link** (`#0075de`): Inline hyperlink — Inter Medium, underline, 15px.

---

## Typography

Two-font system: **Averia Serif Libre** carries all display and heading levels; **Inter** handles all UI (body, labels, buttons, eyebrows). Never swap the roles.

### Font Families

- **Display / Heading**: Averia Serif Libre, Bold (700)
- **UI / Body**: Inter — Regular (400), Medium (500), Semi Bold (600), Bold (700)

### Type Scale

Format: `size / weight / line-height / letter-spacing`

- **display-1**: `64px / 700 / 1.0 / -2.125px` — Averia Serif Libre Bold. Hero wordmarks and brand statements.
- **display-2**: `54px / 700 / 1.04 / -1.875px` — Averia Serif Libre Bold. Section hero headlines ("Meet the night shift").
- **heading-1**: `40px / 700 / 1.1 / -1px` — Averia Serif Libre Bold. Page-level section titles.
- **heading-2**: `26px / 700 / 1.23 / -0.625px` — Averia Serif Libre Bold. Sub-section headers.
- **heading-3**: `22px / 700 / 1.27 / -0.25px` — Averia Serif Libre Bold. Card titles and feature group headers.
- **title**: `20px / 600 / 1.4 / -0.125px` — Averia Serif Libre Bold. Inline module titles, assistant names.
- **body-md**: `16px / 400 / 1.5 / 0` — Inter Regular. Primary body copy for marketing descriptions.
- **body-sm**: `15px / 400 / 1.33 / 0` — Inter Regular. Dense body copy, navigation labels, table rows.
- **button**: `16px / 500 / 1.5 / 0` — Inter Medium. Button and CTA labels at all sizes.
- **caption**: `14px / 400 / 1.43 / 0` — Inter Regular. Captions, metadata, footnotes.
- **eyebrow**: `12px / 600 / 1.33 / 0.125px` — Inter Semi Bold. Section eyebrows in ALL CAPS (e.g. "01 — FOUNDATIONS"). Tracks out 0.125px.

---

## Spacing

8px base unit. Card interiors use `lg` (24px); section vertical gaps stack `xxl` (32px) or larger for an airy, document-like rhythm.

- **xxs**: `4px` — tight chip/icon gap
- **xs**: `8px` — base unit, component inner gap
- **sm**: `12px` — compact inner padding (eyebrow top margin)
- **md**: `16px` — standard gap between list items, grid gap
- **lg**: `24px` — card interior padding (used in all card components)
- **xl**: `28px` — section sub-component top margin
- **xxl**: `32px` — section top margin, major vertical rhythm unit

---

## Border Radius

A deliberate split: tight 4px on form fields, 8px on utility buttons, 12px on content cards, 16px on feature cards, and full 9999px pill on marketing CTAs and badges.

- **xs**: `4px` — text inputs, textareas, spacing bars
- **sm**: `5px` — rarely used intermediate step
- **md**: `8px` — utility/nav buttons, color swatch cards
- **lg**: `12px` — content/feature cards, modals, component show-cards
- **xl**: `16px` — featured marketing cards, elevated card surfaces
- **full**: `9999px` — primary CTA pill buttons, badge chips, "New" labels

---

## Border Width

- **hairline**: `~1px` (rendered as `0.708px` at design scale) — default card border, divider lines, input outlines. Color: `hairline` (#e6e6e6).
- **focus / emphasis**: `1.416px` — used in radius demonstration blocks and some button outlines (matching the fill color on primary button).

---

## Elevation

Two levels. Depth is conveyed primarily through border contrast and surface color variation; shadows are applied sparingly.

- **Level 0 — Flat**: `border: 1px solid hairline (#e6e6e6)`, no shadow. Default card on the warm canvas. Used for: Feature Card, text inputs, all standard list surfaces.
- **Level 1 / 2 — Soft lift**: `box-shadow: 0px 8px 12px rgba(0,0,0,0.1)`. Floating cards, the secondary button, modals, and other overlaid surfaces. A single soft stop — never a hard cast shadow.

---

## Responsive

- **Minimum supported width**: 375px
- **Max container width**: 1440px (sections centered; content column ~1200px)
- **Approach**: Breakpoint-based with fluid containers

| Name    | Width       | Key changes                                                          |
|---------|-------------|----------------------------------------------------------------------|
| Mobile  | < 768px     | Single column; nav → hamburger; CTAs and pricing tiers stack full-width |
| Tablet  | 768–1023px  | Grids collapse toward 2-up / 1-up; nav condenses                    |
| Laptop  | 1024–1279px | Tightened gutters; 3-column grids retained                          |
| Desktop | ≥ 1280px    | Full multi-column grids; centred ~1200px column                     |

Touch targets: pill CTAs clear 44×44px for WCAG-AAA compliance.

---

## Components

### Navigation

- **Height**: 64px
- **Background (light)**: `canvas` (#ffffff), bottom border `hairline` 1px
- **Background (dark)**: `surface-dark` (#191817), bottom border `hairline` 1px
- **Nav item typography**: Inter Medium, 15px, `ink` / `white` depending on theme
- **Nav gap**: 28px between list items
- **CTA button**: `primary` fill, `full` (9999px) border-radius, Inter Semi Bold 15px, white text, height ~37px, padded 23px horizontal

### Buttons

1. **button-primary** — `background: primary (#1e00ff)`, white text, Inter Semi Bold 16px, `md` (8px) corner radius, height 44px, padding 28px horizontal. The only color that ever fills a CTA.
2. **button-utility** — `background: canvas (#ffffff)`, `border: hairline`, black text, Inter Semi Bold 16px, `md` (8px) corner radius, height 36px. Compact nav / plan-select button.
3. **button-secondary** — `background: canvas (#ffffff)`, `border: hairline`, black text, Inter Semi Bold 16px, `md` (8px) corner radius, soft lift shadow (`Level 1`), height 44px. Pairs beside the primary in hero sections.
4. **badge-pill** — `background: secondary (#001896)`, white text, Inter Semi Bold 12px, `full` (9999px) radius, height ~24px, padding 10px horizontal. Used for "New" feature chips and eyebrow labels.

### Links

- **link (inline)**: Color `#0075de`, underline (decoration-from-font), Inter Medium 15px. Used inline within body copy for navigational prose links.

### Cards & Surfaces

1. **Feature Card** — `background: canvas (#ffffff)`, `border: hairline 1px`, `border-radius: xl (16px)`, padding `lg` (24px). The standard marketing card, often topped by a sticker illustration band.
2. **Dark Hero Band** — `background: #213183` (deep indigo variant), no border, `border-radius: lg (12px)`, padding 24px, white text. The single inverted dark island, carrying white display type.
3. **Elevated Card** — `background: canvas (#ffffff)`, no border, `border-radius: xl (16px)`, shadow `Level 1 (0px 8px 12px rgba(0,0,0,0.1))`, padding 24px. Feature cards lifted off the canvas.

### Form Elements

1. **text-input** — `background: canvas (#ffffff)`, `border: hairline 1px`, `border-radius: xs (4px)`, padding 12px vertical / 14px horizontal, Inter Regular 15px, placeholder color `#757575`.
2. **textarea** — Same spec as text-input; height expands to content (~81px default).

### Data Table

- **Header row**: Inter Bold 11px, ALL CAPS, `ink-muted` (#615d59), 1px bottom border `hairline`, letter-spacing 1px.
- **Body rows**: Inter Regular 14px, `ink` (#000000), 1px bottom border `hairline`, row height ~42px.
- **Cell padding**: 14px horizontal.

### Modal Dialog

- **Surface**: `canvas` (#ffffff), `border-radius: lg (12px)`, shadow `Level 1`.
- **Overlay**: semi-transparent dark scrim.
- **Inner padding**: `lg` (24px).
- **Primary action**: `button-primary` full-width or right-aligned.

### Empty State

- Centered layout with illustration or icon placeholder, heading in `heading-3` style, supporting body in `body-sm` / `ink-muted`, and a single `button-primary` CTA.

### Toast / Notification Stack

- Cards stacked from bottom of viewport.
- Variants follow the standard card surface (`canvas`, `hairline` border, `lg` radius) with color-coded left accent or icon for status.

---

## Dark Theme Notes

The dark theme (`DesignSystemDark`) mirrors all component shapes but inverts surfaces:
- Page and section backgrounds: `surface-dark` (#191817)
- Text colors flip to `white` / `ink-faint` (#a39e98) for muted
- Card borders use `ink-muted` (#615d59) instead of `hairline` (#e6e6e6)
- Eyebrow labels use `ink-faint` (#a39e98) instead of `ink-muted`
- Primary blue (#1e00ff) and accents are unchanged across both themes

---

## Do's and Don'ts

- **Do** use `primary` (#1e00ff) for exactly one CTA per view. It is the only fill color that belongs on a button.
- **Do** pair `canvas-soft` (#f6f5f4) as the page background with `canvas` (#ffffff) cards on top for depth without shadows.
- **Do** use Averia Serif Libre exclusively for headings. Use Inter for all UI labels, body copy, and navigation.
- **Don't** use sticker accent colors (sky, purple, pink, orange, teal, green, brown) for functional UI states like errors, warnings, or active indicators — reserve them for decorative illustration bands only.
- **Don't** mix `xs` (4px) and `lg` (12px) corner radii in the same card group. Apply radii by component role: inputs→4px, utility buttons→8px, cards→12–16px, pills→9999px.
- **Don't** add more than one elevated (`Level 1`) shadow per viewport section. Elevation is used sparingly; flat hairline borders carry most surfaces.
- **Do** maintain a 4:1 contrast ratio minimum for all text. `ink` on `canvas-soft` and white on `primary` both meet WCAG AA.
- **Don't** use more than two Inter weight variants on a single screen — prefer Regular + Semi Bold as the default pairing.
