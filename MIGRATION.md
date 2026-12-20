# Migrating to dazo-ui 3.0

3.0 changes how dazo-ui works on the **web**. Each component now has a web
version made of plain HTML elements styled with CSS, and the web build never
loads `react-native` or `react-native-web`. On **iOS and Android nothing
changes**: the components, their look and their behavior are the same as in 2.x.

Most apps only need the first section.

## 1. Installation and bundler setup (web)

Web apps install dazo-ui alone:

```bash
npm install dazo-ui
```

- **Remove the `react-native` → `react-native-web` alias** and the `.web.*`
  extensions you added for dazo-ui (Vite `resolve.alias`, webpack
  `resolve.alias`, Turbopack `resolveAlias`, Next.js `transpilePackages`).
  Keep them only if your app uses React Native components of its own.
- **Uninstall `react-native-web`** if only dazo-ui needed it.
- `react-native` is now an optional peer dependency: web-only apps don't need
  it. `react-native-web` and `next` are no longer peer dependencies.
- React Native's web reset is gone with it. react-native-web added
  `body { margin: 0 }` (and a few other rules) to every page; dazo-ui doesn't
  touch the page outside its components, so add your own reset if you relied
  on it.

## 2. Server rendering

The components send their CSS themselves with React 19's
`<style href precedence>`: React puts it in `<head>` during server rendering
and streaming, so pages arrive styled with no setup.

- Remove `<DazoStyles />` (`dazo-ui/next`) from your root layout.
- Remove `getStyleElement()` / `getStyleSheet()` (`dazo-ui/server`) from your
  document or server.

Both subpaths still exist so 2.x code compiles, but they are `@deprecated` and
add nothing: `getStyleSheet()` returns an empty sheet, `getStyleElement()` and
`<DazoStyles />` render nothing.

In the Next.js App Router, components and providers are marked `'use client'`,
so you can import them from Server Components. There, use the separate names
of the compound components (`TabsList`, `TabsTab`, `TabsPanel`,
`AccordionItem`, `MenuItem`, `MenuSeparator`): a Server Component can't read
`Tabs.List` from a client module. The dotted names work everywhere else.

## 3. Style and ref types

The public types no longer come from `react-native`.

| 2.x | 3.0 |
|---|---|
| `StyleProp<ViewStyle>` | `DazoStyleProp<DazoViewStyle>` |
| `StyleProp<TextStyle>` | `DazoStyleProp<DazoTextStyle>` |
| `ViewStyle['transform']` | `DazoTransform` |
| `Insets` | (removed from the public types) |
| `Ref<View>`, `Ref<Text>`, `Ref<Pressable>` | `Ref<HostHandle>` |
| `Ref<ScrollView>` (scrollable Container) | `Ref<HostHandle \| ScrollHandle>` |
| `Ref<TextInput>` (Input, Textarea) | `Ref<TextFieldHandle>` |

All of them are exported from `dazo-ui`.

- **`style` props** accept the style properties that work on every platform:
  layout, flex, spacing, sizes, position, colors, borders and radii, opacity,
  overflow, z-index, shadows, a simple `transform` list, and the font and text
  properties. Numbers are pixels on every platform. A React Native-only style
  (e.g. `includeFontPadding`) needs a cast; the web ignores it.
- **`ref` is still the platform's own element**: a React Native view on iOS and
  Android, the DOM element on the web (`<button>`, `<input>`, `<div>`). The
  handle types describe what both have (`focus`, `blur`; `clear` and
  `isFocused` for text fields; `scrollTo({ x, y, animated })` and
  `scrollToEnd()` for a scrollable Container). On the web, React Native view
  methods such as `measure`, `measureInWindow` and `setNativeProps` no longer
  exist; use the DOM (`getBoundingClientRect`, styles).
- **`className`** is new on the web, on every component that takes the style
  props: extra CSS classes on its outer element. iOS and Android ignore it.

## 4. Input and Textarea props

Input and Textarea no longer take every React Native `TextInput` prop. They
take `TextFieldProps`: the props that work on iOS, Android and the web.

`testID`, `id`, `nativeID`, `placeholder`, `placeholderTextColor`,
`defaultValue`, `editable`, `readOnly`, `maxLength`, `autoFocus`,
`secureTextEntry`, `keyboardType`, `inputMode`, `returnKeyType`,
`enterKeyHint`, `autoCapitalize`, `autoCorrect`, `autoComplete`, `spellCheck`,
`selectTextOnFocus`, `aria-label`, `accessibilityLabel`, `accessibilityHint`,
`onFocus`, `onBlur`, `onSubmitEditing`, `onKeyPress` (and Textarea's
`onContentSizeChange`).

On the web they map to HTML: `keyboardType` to `type` and `inputmode`,
`returnKeyType` to `enterkeyhint`, React Native's `autoComplete` names to
HTML's (`password-new` → `new-password`, `sms-otp` → `one-time-code`), Enter to
`onSubmitEditing`.

Props for one platform only are gone, for example `textContentType`,
`clearButtonMode`, `selectionColor`, `underlineColorAndroid`,
`importantForAutofill`, `selection`, `onChange` (React Native's event; use
`onChangeText`) and `onSelectionChange`. If you need one, wrap
`TextInput` yourself on that platform.

The events have small shared shapes: `onFocus` / `onBlur` get an event with
`nativeEvent`, `onSubmitEditing` gets `{ nativeEvent: { text } }`, `onKeyPress`
gets `{ nativeEvent: { key } }`. Handlers typed with React Native's event types
still type-check.

## 5. CSS variables

On the web, every theme token is a CSS custom property, set by `ThemeProvider`
on its subtree (and on `:root` with the light theme when there is no
provider). Your own CSS can read them; the names only ever get added, never
renamed.

| Variable | Token |
|---|---|
| `--dz-color-<role>` | `colors.primary` → `--dz-color-primary`, `colors.foregroundMuted` → `--dz-color-foreground-muted` |
| `--dz-space-<step>` | `space[1.5]` → `--dz-space-1-5` |
| `--dz-spacing-<name>` | `spacing.md` → `--dz-spacing-md` |
| `--dz-radius-<name>` | `radius.lg` → `--dz-radius-lg` |
| `--dz-border-width-<name>` | `borderWidth.thin` → `--dz-border-width-thin` |
| `--dz-font-size-<name>` | `fontSize.base` → `--dz-font-size-base` |
| `--dz-leading-<name>` | `leading.base` → `--dz-leading-base` |
| `--dz-font-weight-<name>` | `fontWeight.bold` → `--dz-font-weight-bold` |
| `--dz-font-family-<name>` | `fontFamily.regular` → `--dz-font-family-regular` |
| `--dz-line-height-<name>` | `lineHeight.normal` → `--dz-line-height-normal` |
| `--dz-control-height-<size>` | `controlHeight.md` → `--dz-control-height-md` |
| `--dz-icon-size-<size>` | `iconSize.md` → `--dz-icon-size-md` |
| `--dz-shadow-<level>` | `shadow.md` → `--dz-shadow-md` (a `box-shadow`) |
| `--dz-duration-<name>` | `motion.duration.fast` → `--dz-duration-fast` |
| `--dz-easing-<name>` | `motion.easing.enter` → `--dz-easing-enter` |
| `--dz-skeleton` | the placeholder color of `<Skeleton>` |

Components use `dz-` classes inside `:where()`, so a rule of your own with one
class (or `className` plus your CSS) overrides them. The `r-…` class names
react-native-web generated are gone: selectors and tests that relied on them
need to target roles, labels, `data-testid` or your own `className` instead.

## 6. Smaller web behavior changes

- Popovers, menus and tooltips follow the page's `dir="rtl"` when they flip
  sides, as Tabs, Menu and RadioGroup arrows already did in 2.4.
- Table is announced as a table (rows, column headers, cells).
- DatePicker's Clear button no longer opens the calendar as well.
- Select without an `OverlayHost` opens its options in a small modal dialog of
  its own (React Native's `Modal` on iOS and Android, as before).
