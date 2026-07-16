# Design — Animalia

A locked design system for this app. Every page redesign reads this file before emitting code. Do not regenerate per page — extend or amend this file when the system needs to grow.

## Genre

atmospheric — dark canvas, warm radial blooms, weighty sans display, single warm accent, fade-in motion.

## Macrostructure family

- App pages (chat): **Workbench** — sidebar nav (N3 side-rail) + top bar + scrollable content area.
- Auth pages (login, signup): **Letter** — single-purpose centered form. Login and Signup differ in section rhythm (login: compact single-block; signup: two-section with name field split).
- Content pages (about, account): **Long Document** — editorial scroll with section heads and body.

## Theme tokens (per animal)

Three dark palettes that share the same lightness band. Each animates the `--color-accent` per animal. `--color-paper` values are dark (L ≈ 7–21 %). No pure `#fff` or `#000`.

### Mist (cat)

| Token | OKLCH | Role |
|---|---|---|
| `--color-paper` | oklch(12% 0.015 260) | body background |
| `--color-paper-2` | oklch(21% 0.02 260) | surface / bubble |
| `--color-paper-3` | oklch(7% 0.01 260) | sidebar |
| `--color-ink` | oklch(90% 0.01 260) | primary text |
| `--color-ink-2` | oklch(62% 0.02 260) | muted text |
| `--color-accent` | oklch(63% 0.04 235) | primary accent (steel blue) |
| `--color-rule` | oklch(63% 0.04 235 / 0.08) | hairline border |
| `--color-error` | oklch(60% 0.22 30) | error red |

### Husky (dog)

| Token | OKLCH | Role |
|---|---|---|
| `--color-paper` | oklch(13% 0.015 260) | body background |
| `--color-paper-2` | oklch(22% 0.025 260) | surface / bubble |
| `--color-paper-3` | oklch(7% 0.01 260) | sidebar |
| `--color-ink` | oklch(91% 0.01 260) | primary text |
| `--color-ink-2` | oklch(60% 0.025 260) | muted text |
| `--color-accent` | oklch(70% 0.06 240) | primary accent (sky blue) |
| `--color-rule` | oklch(70% 0.06 240 / 0.08) | hairline border |
| `--color-error` | oklch(60% 0.22 30) | error red |

### Silver (owl)

| Token | OKLCH | Role |
|---|---|---|
| `--color-paper` | oklch(10% 0.01 270) | body background |
| `--color-paper-2` | oklch(18% 0.02 270) | surface / bubble |
| `--color-paper-3` | oklch(5% 0.01 270) | sidebar |
| `--color-ink` | oklch(88% 0.01 270) | primary text |
| `--color-ink-2` | oklch(56% 0.02 270) | muted text |
| `--color-accent` | oklch(68% 0.03 250) | primary accent (slate blue) |
| `--color-rule` | oklch(68% 0.03 250 / 0.08) | hairline border |
| `--color-error` | oklch(60% 0.22 30) | error red |

## Typography

- Display: **Inter 600**, letter-spacing `-0.02em`, roman (`font-style: normal`). No italic headers.
- Body: **Inter 400**, letter-spacing `0em`.
- Mono bits: tabular-nums (`font-variant-numeric: tabular-nums`) on timestamps, metrics.
- Type scale: 11px / 12px / 13px / 14px / 15px / 16px / 18px / 20px / 24px / 26px.

## Spacing

4-point scale via named tokens in `theme/tokens.ts`. Components reference `spaceSm` / `spaceMd` / `spaceLg` etc., never raw pixel values.

## Motion

- Easings: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)` defined in `theme/tokens.ts`.
- Reveal: fade-in only (opacity 0→1). No slide, no bounce.
- Microinteractions: specified properties only (no `transition: all`). Instant focus rings. `--dur-short: 150ms`, `--dur-long: 250ms`.
- Reduced motion: `@media (prefers-reduced-motion: reduce)` kills all animation (already in index.css).

## Microinteractions stance

- Silent success — no celebratory toasts.
- Hover delay 800ms, focus delay 0ms.
- Confirm delete on destructive irreversible actions; optimistic delete for reversible ones.
- Focus rings appear instantly — never animated.

## CTA voice

- Primary: accent fill, no border, 8px radius, label in paper color (theme.background), no hover brightness filter — use instead a subtle background-lighten via `theme.primary` → `theme.primary` at L+5%.
- Secondary: transparent, accent text, 8px radius, hover fills to accent-08.

## Per-page allowances

- App pages (chat): no enrichment — function carries the page. One subtle radial-gradient bloom on ChatWindow background (allowed per atmospheric genre).
- Auth pages: no enrichment. Typography only.
- Content pages: no enrichment. Typography only.

## What pages MUST share

- The accent colour (per animal).
- The font family (Inter 400/600) and letter-spacing discipline.
- The CTA voice (button shape, border-radius, padding).
- The error colour and placement.
- The `transition` discipline (never `all`).

## What pages MAY differ on

- Section rhythm within the page-type family (Login ≠ Signup structure).
- Padding/margin values (within the 4-pt scale).
- Presence of a radial-gradient bloom (app page only).

## Exports

Drop-in formats for re-using this design system in other projects.

### tokens.css

```css
:root {
  --color-paper:      oklch(12% 0.015 260);
  --color-paper-2:    oklch(21% 0.02 260);
  --color-paper-3:    oklch(7% 0.01 260);
  --color-ink:        oklch(90% 0.01 260);
  --color-ink-2:      oklch(62% 0.02 260);
  --color-accent:     oklch(63% 0.04 235);
  --color-error:      oklch(60% 0.22 30);
  --color-rule:       oklch(63% 0.04 235 / 0.08);

  --font-display: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-body:    "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  --space-xs:  4px;   --space-sm:  8px;  --space-md:  12px;
  --space-lg:  16px;  --space-xl:  24px; --space-2xl: 32px;
  --space-3xl: 40px;  --space-4xl: 48px;

  --text-xs:   11px;  --text-sm:  12px;  --text-md:  13px;
  --text-base: 14px;  --text-lg:  15px;  --text-xl:  16px;
  --text-2xl:  20px;  --text-3xl: 24px;  --text-4xl: 26px;

  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --dur-short:   150ms;
  --dur-long:    250ms;
  --radius-card: 16px;
  --radius-pill: 8px;
}
```
