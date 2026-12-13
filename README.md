# pannacotta

Calm, warm-grey React components with frosted-glass surfaces, built on Tailwind CSS v4.

Early work in progress: the design tokens and buttons are here, more components come next.

## Install

Not yet on npm; once published:

```sh
npm install pannacotta
```

Requires React 19 and Tailwind CSS v4. Tailwind setups with a `prefix()` are not supported.

## Use

Import the tokens after Tailwind in your stylesheet, and point Tailwind at the package so it generates the classes
its components use (the path is relative to that stylesheet):

```css
@import "tailwindcss";
@import "pannacotta/tokens.css";
@source "../node_modules/pannacotta/dist";
```

## Components

Every component passes its `ref` and any other props, `data-*` attributes and event handlers included, to its root
element.

```tsx
import { Button, IconButton } from "pannacotta";

<Button variant="primary" iconEnd={<ArrowRight />}>Continue</Button>
<IconButton label="Close" icon={<X />} />
```

- **Button**: variants `primary`, `secondary` (default), `ghost`, `danger`; sizes `sm`, `md` (default), `lg`; a
  pill shape. `iconStart` and `iconEnd` take any icon. `loading` shows a spinner in the icon's place (or over a
  text-only label), so the width never jumps, and keeps the button focusable while it blocks its click.
- **IconButton**: a round, icon-only button whose `label` is required and becomes its accessible name. Same variants
  and sizes; `ghost` by default.

Set colours and sizes through the props: a `className` such as `bg-*` or `text-lg` may or may not win over the
variant, depending on CSS order.

### Pill geometry

Both buttons share the `pc-button` utility from `tokens.css`, set by `--pc-py` (0.5em) and `--pc-px` (1em); a size
only changes the font size and line height, and everything else follows:

- the height is `1lh + 2 × py`, and the pill radius is half of it;
- an icon is `1lh` square, and an icon at an end sits `py` from the edge, centred in the rounded end;
- text at an end gets the curve's average inset, `r² × (1 − π/4) / (half the height)`, as extra space, so its
  average distance to the curved edge equals `px`;
- the gap is `max(py, px − (1lh − 1cap) / 2)`.

The same rules cover icon-start, icon-end, text-only and icon-only buttons; the last becomes a circle. To change the
geometry, set the variables on the button, e.g. `className="[--pc-px:1.5em]"` or `[--pc-r:0.5rem]`; plain `px-*`,
`rounded-*` or `h-*` classes change the box without the rules that depend on it.

Browsers without CSS typed arithmetic (before Chrome 140, Safari 26 and Firefox 158) use the pill-only form
`(1 − π/4) × r` for the text's extra space, and browsers without the `cap` unit assume a cap height of 0.7em.

## Tokens

The tokens are a Tailwind `@theme` block, so each one is both a CSS variable and a utility class; the same file
also carries the `pc-glass` and `pc-button` utilities. Everything except the neutral scale lives under a `pc-`
prefix, so importing the tokens leaves your app's classes alone. The one exception is `dark:`, which then follows the
`.dark` class.

- **Neutral scale** `warm-50` … `warm-950`: one warm grey that carries the interface.
- **Surfaces** `pc-canvas`, `pc-surface`, `pc-inset`, `pc-raised`, and `pc-glass` (translucent).
- **Lines** `pc-line`.
- **Text** `pc-fg` and `pc-fg-muted`, at WCAG AA contrast on every surface and on glass over any of them or over a
  signal colour.
- **Signals** `pc-primary`, `pc-success`, `pc-warning`, `pc-danger`, `pc-info`, each with a `pc-on-*` text colour.
- **Radius** `rounded-pc-sm`, `-md`, `-lg`, `-xl`; **shadow** `shadow-pc-raised`, `shadow-pc-glass`; **blur**
  `blur-pc-glass`.
- **Type** `text-pc-label`, `text-pc-body`, `text-pc-title`, `text-pc-display`.

The `pc-glass` utility adds the backdrop blur and shadow, and falls back to an opaque surface under
`prefers-reduced-transparency` or where `backdrop-filter` is unsupported.

Dark mode follows a `.dark` class on any ancestor, usually `<html>`: the `pc-` colours and the shadows switch under it,
the neutral scale stays fixed. Setting `color-scheme` is left to your app.

## Develop

```sh
npm install
npm run dev
```

`npm run dev` serves the demo page; `npm test`, `npm run lint` and `npm run typecheck` check the code.

## Licence

[MIT](LICENSE)
