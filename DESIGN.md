# Design

Visual system for the Andres Rocha Tapia portfolio. Register: **brand**. Direction: **bold, data-drenched, instrument-grade scientific** — a deep-navy immersive hero and footer with a light, highly legible body. The palette is the candidate's own CV identity; identity-preservation governs color.

## Theme

Light-body with deep-navy anchor sections. The hero, the contact call-to-action, and the footer are navy-drenched full-bleed; content between them sits on a cool near-white for readability and recruiter trust. No dark-mode toggle — the light/navy interplay *is* the theme. The mood: a beautifully engineered scientific instrument — exact, calm, confident. The navy anchors are **solid, flat fills** (hero and project-hero on `--navy-900`, contact on `--navy-800`, footer on `--navy-900`), differentiated by tone rather than gradients; depth on the hero comes from the live data canvas, not a background wash. The one remaining gradient is a functional transparent→navy scrim that seats the hero canvas.

## Color

Anchored to the CV palette (`#1e3d58`, `#057dcd`, `#43b0f1`, `#e8eef1`). Expressed as CSS custom properties; values verified for WCAG AA.

| Token | Value | Role |
|---|---|---|
| `--navy-900` | `#122636` | Deepest navy — hero & project-hero base, footer |
| `--navy-800` | `#173047` | Navy elevation, cards on navy |
| `--navy-700` | `#1e3d58` | **CV navy** — primary dark anchor |
| `--navy-600` | `#2a5175` | Navy borders / hairlines on dark |
| `--signal` | `#057dcd` | **CV primary** — buttons, key accents, headings-on-light emphasis |
| `--signal-bright` | `#43b0f1` | **CV secondary** — glows, on-navy accent, data-motif highlight |
| `--signal-ink` | `#075a92` | Accessible accent text / inline links on light (≥6:1) |
| `--ice` | `#e8eef1` | **CV light** — tint fills, on-navy soft text, chips |
| `--bg` | `#f7f9fb` | Body background (cool near-white, tinted toward navy hue) |
| `--surface` | `#ffffff` | Cards, panels, raised surfaces |
| `--surface-alt` | `#eef3f7` | Alternating band / inset fills |
| `--ink` | `#14293a` | Body text on light (~13:1) |
| `--ink-soft` | `#44566a` | Secondary text on light (~7:1) |
| `--ink-mute` | `#526475` | Captions / meta on light (~5:1) |
| `--border` | `#d8e0e8` | Hairlines on light |

**Contrast strategy.** On light, body uses `--ink`/`--ink-soft`; links and accent labels use `--signal-ink` (never raw `#057dcd` at body size). On navy, text is `--ice`/white (≥11:1); `--signal-bright` is used only for large text, glyphs, and graphic accents. No gray-on-color; tints are navy-hue shades, never warm.

## Typography

Two families, paired on a contrast axis (grotesque vs. monospace). No reflex-reject faces.

- **Archivo** (variable, weight 400–900 + width axis) — display and body. Hero uses the expanded width at weight 800–900 for the bold, engineered headline. Headings 600–800; body 400–500. Tracking tightens on large sizes (floor −0.03em), never below.
- **JetBrains Mono** (400/500/700) — the *data voice*: metric readouts, section indices, code blocks, figure/axis labels, status chips, tags. Legitimate here because the work genuinely is data/code — never decorative.

Scale: fluid `clamp()`, ratio ≥1.25. Hero display max ≤ 6rem. Body 16–18px, line-height 1.6 on light, +0.06 on navy. Line length capped 65–72ch. `text-wrap: balance` on h1–h3, `pretty` on prose.

## Motion

Motion is part of the build, exponential ease-out, no bounce.

- **Hero data motif** — a live canvas of qPCR-style amplification/sigmoid curves drawing across a faint measurement grid with drifting glow points, in `--signal-bright` on navy. It evokes the actual calibration-curve work. Reduced-motion / no-JS renders the final static curves.
- **Scroll reveals** — sections and list items fade/rise in with a short stagger, enhancing an already-visible default (content is never gated on the animation; the initial hidden state is scoped to `html.js` only).
- **Metric count-up** — readout figures count to their value on first view; reduced-motion shows the final number immediately.
- **Micro-interactions** — button/label lifts, nav condense-on-scroll, focus rings. All under 250ms.

Every animation has a `@media (prefers-reduced-motion: reduce)` path (instant/crossfade).

## Components

- **Nav** — fixed; transparent ice-on-navy over the hero, condensing to a solid frosted light bar with a hairline after scroll. Active-section highlight; mobile disclosure menu.
- **Buttons** — primary: `--signal` fill, white text, subtle lift. Secondary on navy: `--ice` hairline outline. Pill-free, squared-soft radius (8px) to read technical rather than consumer.
- **Readout band** — instrument-panel row of proof metrics: large JetBrains Mono figure + Archivo label + mono unit, separated by thin rules on an ice/navy field. Deliberately *not* the gradient hero-metric card.
- **Work entries** — non-uniform: a featured project spans wide with a large figure; others form a responsive `auto-fit` grid. Real scientific figures are the imagery.
- **Timeline** — vertical dated spine for the four roles (a genuine sequence, so dates/order carry meaning).
- **Publication rows** — full-width ruled list: title, venue italic, year, DOI link.
- **Skill matrix** — grouped label + wrapped mono tags, no icon-card grid.
- **Pull quote** — the reference-letter line, large, navy, with attribution.

## Layout

- Container max ~1160px; long-form text column ~68ch. Fluid `clamp()` section rhythm — generous separations, tight groupings within.
- Asymmetry where it earns emphasis (hero, about split, featured project); symmetric grids only where the content is genuinely parallel (skills, secondary projects).
- Radii: 8px controls, 14px panels/figures. Shadows are soft and navy-tinted, used sparingly for elevation, never as decoration.
- Full breakpoint testing; hero headline copy verified against overflow at every width.

## Imagery

A professional portrait (`assets/profile.jpg`) anchors the hero as the primary trust signal — the person is present in the first viewport, framed as a raised panel on navy (hairline navy-600 border, inset ring, soft shadow), tall 4/5 crop beside the headline on desktop and a compact square above it on mobile. The about section stays a facts/quote profile panel (no second photo). Beyond the portrait, the scientific output figures in `assets/figures/` are the imagery — calibration curves, ridge plots, interpolated spectral surfaces, droplet-detection microscopy, thermal animations. Data visualization *is* imagery in this register; no colored-block placeholders.
