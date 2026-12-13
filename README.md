# pannacotta

Calm, warm-grey React components with frosted-glass surfaces, built on Tailwind CSS v4.

Early work in progress: the design tokens are here, components come next.

## Install

Not yet on npm; once published:

```sh
npm install pannacotta
```

Requires React 19 and Tailwind CSS v4.

## Use

Import the tokens after Tailwind in your stylesheet, and point Tailwind at the package so it generates the classes
its components use (the path is relative to that stylesheet):

```css
@import "tailwindcss";
@import "pannacotta/tokens.css";
@source "../node_modules/pannacotta/dist";
```

## Tokens

The tokens are a Tailwind `@theme` block, so each one is both a CSS variable and a utility class. Everything except
the neutral scale lives under a `pc-` prefix, so importing the tokens leaves your app's classes alone, except
`dark:`, which then follows the `.dark` class.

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
