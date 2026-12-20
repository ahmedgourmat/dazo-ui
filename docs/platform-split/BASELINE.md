# Platform split: baseline

Measured in Phase 0 on 2026-12-09, on the `platform-split` branch before any component changed. The working tree includes the unreleased 2.4.1 work, which already moved the web Button, Progress, Skeleton and Switch off `Animated`. That is why ThemeProvider + Button is about 91 kB gzip here, not the 130 kB measured on 2.4.0.

## Web app sizes, with React included

What a web app ships: the tiny apps in `src/scripts/size-apps`, bundled with production React, `react-native` aliased to `react-native-web` and nothing left out. Minified with Rolldown. The brotli numbers are the size-limit `app:` entries in `src/.size-limit.js`; gzip is level 9 on the same bundle.

| App | Minified | gzip | brotli (size-limit) |
|---|---|---|---|
| React + react-dom, one plain `<button>` (the floor) | 190.2 kB | 58.9 kB | 50.8 kB |
| ThemeProvider + Button | 287.3 kB | 90.7 kB | 77.8 kB |
| ThemeProvider + every export | 462.2 kB | 142.9 kB | 121.7 kB |

**What's in them** (share of the minified code before compression):

| App | react-dom | react-native-web and its helpers¹ | dazo-ui | react + scheduler |
|---|---|---|---|---|
| ThemeProvider + Button | 63.4% | 29.0% | 3.6% | 3.6% |
| ThemeProvider + every export | 40.9% | 35.6% | 21.1% | 2.3% |

¹ `react-native-web`, `inline-style-prefixer`, `@react-native/normalize-colors`, `css-in-js-utils`, `styleq`, `@babel/runtime`, `hyphenate-style-name`, `fbjs`, `memoize-one`, `nullthrows`.

So for ThemeProvider + Button, removing react-native-web is worth up to about 27 kB brotli (77.8 → ~51 kB plus whatever the CSS version of dazo-ui adds). **Phase 6 target:** ThemeProvider + Button below 77.8 kB brotli / 90.7 kB gzip; the realistic floor is about 55 kB brotli.

## Library-only sizes

The existing `web:` and `native:` size-limit entries (peers left out) all pass their budgets. Selected values (brotli):

| Entry | web | native |
|---|---|---|
| Whole library | 29.03 kB | 28.46 kB |
| Button only | 3.67 kB | 3.50 kB |
| Switch only | 3.96 kB | 3.81 kB |
| OverlayHost + Combobox | 8.46 kB | 8.14 kB |
| Select | 7.64 kB | 6.79 kB |

These will shrink less than the app numbers, or grow: the web components gain their CSS strings, while react-native-web leaves.

## React Native in `dist/web`

From `node scripts/check-platform-builds.js --report`:

- **52 of 98** web modules import `react-native` (52 `.js`, 52 `.cjs`, 38 `.d.ts`, 38 `.d.cts`). Target: 0.
- **21** incomplete pairs: every one is a base file next to a `.web` file. Phase 1 renames them to `.native`.

## Screenshots

`apps/visual` takes 26 screenshots (every component section, light and dark, plus focus, hover and an open Select).

- **Linux references (the committed ones): not made yet.** `pnpm --filter visual test:visual:update` failed twice in Phase 0 on this machine: first the Playwright image download broke off, then `pnpm install` inside the container crashed with I/O errors and the Docker daemon stopped responding. The alternative is the **Update screenshots** workflow on the pushed `platform-split` branch; its PNGs go in `apps/visual/tests/__screenshots__`.
- **Local Windows references:** the git-ignored `apps/visual/tests/__screenshots__/win32` folder (made 2026-11-27). The Phase 0 tree matches it: **26 of 26 pass**. Until the Linux references are committed, every phase is compared against this folder. Don't regenerate it before Phase 6.

## Result (Phase 6, 3.0.0)

Measured on 2026-12-20 with the same size-limit `app:` entries, now without a
`react-native` alias (a web app needs none, and the bundle would fail if the
web build still loaded React Native). Brotli, React and react-dom included.

| App | Phase 0 | 3.0.0 | Change |
|---|---|---|---|
| React + react-dom (the floor) | 50.8 kB | 50.8 kB | — |
| ThemeProvider + Button | 77.8 kB | 56.6 kB | −21.2 kB (−27%) |
| ThemeProvider + every export | 121.7 kB | 84.2 kB | −37.5 kB (−31%) |

ThemeProvider + Button now adds 5.8 kB to React, against 27 kB before: the
Phase 6 target (below 77.8 kB, about 55 kB realistic) is met.

The `web:` entries, which leave peers out, grew: their styling used to be
react-native-web's (a peer, so not counted) and is now dazo-ui's own CSS.
`web: whole library` is 33.6 kB. The `native:` entries are unchanged.

