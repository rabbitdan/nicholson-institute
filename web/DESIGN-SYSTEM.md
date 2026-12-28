# Nicholson design system

Files:
- `tokens.css`: variables only (palette, spacing, grid, type, interaction)
- `base.css`: element defaults, `.grid`, focus ring, `.surface--*` classes
- `check-contrast.mjs`: run `node check-contrast.mjs` after changing any colour. It fails if a surface drops below the level it declares.

## Principles

1. WCAG AA everywhere, AAA wherever the design allows. Where a part only reaches AA, it is listed below.
2. Plain HTML first. Use the native element (button, a, input) before building anything custom.
3. Never rely on colour alone. Links are underlined. Errors carry text, not just red.
4. Pick a surface, not a colour pair. A surface sets background and text together.

## Colour: which text goes on which colour

Ratios use the WCAG formula. Body text needs 4.5 for AA and 7 for AAA. Large text (24px / 1.5rem and up, or 18.66px bold) needs 3 for AA and 4.5 for AAA.

| Surface | Class | Text | Ratio | Body text | Large text |
|---|---|---|---|---|---|
| White `#fefefe` | `surface--white` | black | 17.26 | AAA | AAA |
| Black `#1a1a1a` | `surface--black` | white | 17.26 | AAA | AAA |
| Paper `#f8f4ef` | `surface--paper` | brick | 12.78 | AAA | AAA |
| Blue sky `#7eafd4` | `surface--blue-sky` | black | 7.43 | AAA | AAA |
| Sunlight `#f3bc1b` | `surface--sunlight` | black | 9.96 | AAA | AAA |
| Pink clay `#fabbab` | `surface--pink-clay` | black | 10.58 | AAA | AAA |
| Brick `#561317` | `surface--brick` | white | 13.87 | AAA | AAA |
| Red `#db5762` | `surface--red` | black | 4.60 | AA | AAA |
| Greenscape `#009762` | `surface--greenscape` | black | 4.64 | AA | AAA |

Never use: white on blue sky (2.19), sunlight (1.63) or pink clay (1.54); black on brick (1.24).

### The problem with red and green

The original brand values fail AA for body text with both text colours:

| Colour | Black text | White text |
|---|---|---|
| Red `#da525d` | 4.43 | 3.67 |
| Greenscape `#00925f` | 4.37 | 3.71 |

Black on red misses AA by 0.07. `--red-surface` and `--greenscape-surface` in `tokens.css` are tiny lightness shifts (`#db5762`, `#009762`) that reach 4.6 and 4.64. That gives AA for body text and AAA for large text only. The original `--red` and `--greenscape` stay in the palette for things with no text on them.

### Open decision: AAA body text on red and green

Only a bigger change gets there. Same hue, changed lightness:

| Colour | With black text, 7:1 | With white text, 7:1 |
|---|---|---|
| Red | `#e68b92` (lighter, more pink) | `#a1232d` (darker) |
| Greenscape | `#00bc7a` (lighter, brighter) | `#00613f` (darker) |

Options: (a) keep the tiny shift and accept AA on those two surfaces, (b) use these variants and change the look, (c) never put body text on red or green, only headings and graphics. Currently (a).

### Coloured text, icons and borders

- Text in a colour other than the surface text: on white only brick passes AAA (13.87). On black, blue sky (7.43), sunlight (9.96) and pink clay (10.58) pass AAA. Use `--surface-accent` where defined.
- Red and green as text pass only 3:1 on white (3.67, 3.71), which is large text AA at best. Don't use them as text colours.
- Icons, input borders and chart marks need 3:1 against what they sit on (WCAG 1.4.11). Red and green on white pass at 3.67 and 3.71.

## Grid

Mobile first. Gutter is the space between columns, margin is the space at the page edge. Content is capped at `--site-max-width` (1900px).

| Name | Viewport | Columns | Gutter | Margin |
|---|---|---|---|---|
| xxs | 320 to 479px | 2 | 12px (`--space-3`) | 16px (`--space-4`) |
| xs | 480 to 767px | 6 | 12px | 16px |
| s | 768 to 1023px | 6 | 12px | 16px |
| m | 1024 to 1439px | 12 | 16px (`--space-4`) | 32px (`--space-8`) |
| l | 1440 to 1767px | 12 | 16px | 32px |
| xl | 1768px and up | 12 | 16px | 32px |

It is a 12 column grid at 1024px and up. Below that it is 6, and 2 on the smallest screens. Breakpoints are written in ems in the CSS (30em, 64em), so layouts still work when users raise their text size.

## Type

| Element | Size at 768px+ | Size below 768px | Case | Weight |
|---|---|---|---|---|
| h1 | 3rem | 2rem | uppercase | normal |
| h2 | 2.5rem | 1.75rem | normal | normal |
| h3 | 2rem | 1.5rem | normal | normal |
| p | 1rem | 1rem | normal | normal |
| small | 1rem | 1rem | normal | normal |

The sizes below 768px are a proposal, not part of your spec. A 48px uppercase word like "COLLECTIONS" is wider than the 288px of content on a 320px screen. Change them if you disagree, but test a long word at 320px.

All headings stay at 1.5rem or above, so they count as large text for contrast.

Text rules for AAA readability (WCAG 1.4.8):
- Line height 1.5 in body text (`--leading-body`).
- No more than 80 characters per line (`--measure` is 70ch).
- Left aligned, never justified.
- Paragraph spacing is set to 1.5em. This is unverified against the exact 1.4.8 wording, so check it.
- Layouts must survive text resized to 200% and 400% zoom at 320px wide without horizontal scrolling.

## Interaction

- Focus: two-tone ring, white outer and black inner, shown with `:focus-visible` on everything focusable. Not yet tested in a browser on every surface.
- Target size: 44px minimum for buttons and links that stand alone (`--target-min`). The AA minimum is 24px.
- Motion: durations drop to 0 for `prefers-reduced-motion`. Nothing auto-plays.

## Not decided yet

- Font family is Montserrat, loaded by the site layout.
- `small` is the same size as `p` (1rem). If that is deliberate, it differs only by meaning, so give it a visual difference such as weight, or drop it.
- Error, success and disabled states. None of the palette is obviously "error". They need text and an icon, not just colour.
- h4 to h6, lists, blockquote, captions, forms.
- Components. Header, footer and the text/image component should be rebuilt on these tokens first.

## Adding to the system

1. Add a token only when a second place needs the same value.
2. A new colour surface needs a `--surface-level` and must pass `node check-contrast.mjs`.
3. Every new component needs: purpose, states, keyboard behaviour, and the accessibility decisions made.
