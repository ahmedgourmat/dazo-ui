# Changelog

All notable changes to dazo-ui are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [3.0.0] - 2026-12-20

The web components are rebuilt as plain HTML and CSS: the web build never
loads `react-native` or `react-native-web`. iOS and Android are unchanged.
[MIGRATION.md](https://github.com/ahmedgourmat/dazo-ui/blob/main/MIGRATION.md)
has the steps.

### Breaking

- Web apps install `dazo-ui` alone, with no `react-native` alias and no
  bundler setup. `react-native` is an optional peer dependency (iOS and
  Android only); `react-native-web` and `next` are no longer peer dependencies.
- Public `style` props use dazo-ui's own types (`DazoStyleProp<DazoViewStyle>`,
  `DazoStyleProp<DazoTextStyle>`) instead of React Native's, and `ref` props
  are typed `HostHandle`, `ScrollHandle` or `TextFieldHandle`. The ref is still
  the platform's element: a React Native view on iOS and Android, the DOM
  element on the web.
- `Input` and `Textarea` take `TextFieldProps`, the text field props that work
  on every platform, instead of every React Native `TextInput` prop. Props for
  one platform only (`textContentType`, `clearButtonMode`, `selection`, …) are
  gone.
- The web DOM changes completely: react-native-web's `r-…` classes are gone;
  components use `dz-` classes and the theme's CSS variables. The page no
  longer gets react-native-web's reset (`body { margin: 0 }`).

### Added

- Theme tokens as CSS variables on the web (`--dz-color-primary`,
  `--dz-space-4`, …), sent by `ThemeProvider` with the server-rendered HTML,
  light and dark, so nothing flashes. The names are listed in MIGRATION.md.
- `className` on every component that takes the style props (web only).
- `'use client'` on components, providers and contexts, so React Server
  Components can import dazo-ui (checked with a Next.js 16 App Router build).
  In Server Components, use `TabsList`, `TabsTab`, `TabsPanel`,
  `AccordionItem`, `MenuItem` and `MenuSeparator` instead of the dotted names.
- Exported types: `HostHandle`, `ScrollHandle`, `TextFieldHandle`,
  `TextFieldProps`, `KeyboardType`, `ReturnKeyType`, the `Dazo…` style types
  and `InputProps`.
- A scrollable `Container`'s ref has React Native's `scrollTo({ x, y, animated })`
  and `scrollToEnd()` on the web too.

### Changed

- Web apps are much smaller: a page with `ThemeProvider` and a `Button` goes
  from 77.8 kB to 56.6 kB with React and react-dom (minified and brotli), the
  whole library from 121.7 kB to 84.2 kB.
- Hover, pressed and keyboard focus are CSS (`:hover`, `:active`,
  `:focus-visible`) on the web.
- Popovers, menus and tooltips follow the page's `dir="rtl"` when they flip
  sides. Table is announced as a table, with rows, column headers and cells.
- Select without an `OverlayHost` opens its options in a modal dialog of its
  own on the web (React Native's `Modal` on iOS and Android, as before).

### Deprecated

- `dazo-ui/server` (`getStyleElement`, `getStyleSheet`) and `dazo-ui/next`
  (`DazoStyles`): the components send their CSS themselves, so these add
  nothing; remove them.

### Fixed

- An icon that inherits its color (`<Text color='inherit'>`) in a Button now
  takes the button's text color, so it shows in dark mode.
- DatePicker's Clear button no longer also opens the browser's calendar.

## [2.4.1] - 2026-12-10

### Fixed

- Web apps no longer download React Native's `Animated` (about 31 kB, minified and brotli) through
  `Skeleton`, `Switch` or `Progress`, or any component with a skeleton placeholder. On the web they
  animate with CSS, as before; iOS and Android still use `Animated`. For a web app using Skeleton,
  Switch and Progress, the bundle with react-native-web goes from 61 kB to 30 kB. `check:package`
  now fails if `Animated` comes back into the web build
  ([#105](https://github.com/ahmedgourmat/dazo-ui/issues/105)).
- `ThemeProvider` compares `theme` and a custom `accent` by content, so an inline
  `theme={{ … }}` (a new object on every render) no longer rebuilds the theme and re-renders the
  whole app each time ([#43](https://github.com/ahmedgourmat/dazo-ui/issues/43)).

## [2.4.0] - 2026-12-06

### Added

- `Tabs`, `Tabs.List`, `Tabs.Tab` and `Tabs.Panel`: views of the same screen, with a sliding
  indicator, a tab row that scrolls and keeps the selected tab in view, badges, and disabled tabs.
  Panels mount on first visit and stay mounted (`unmountOnHide` to opt out). On the web, arrows
  move between tabs and select them (`activation="manual"` to only move focus)
  ([#90](https://github.com/ahmedgourmat/dazo-ui/issues/90)).
- `SegmentedControl`: two to five options with a sliding thumb, sizes, `fullWidth` and disabled
  options; a radio group for screen readers ([#91](https://github.com/ahmedgourmat/dazo-ui/issues/91)).
- `Accordion` and `Accordion.Item`: `single` (optionally `collapsible`) or `multiple`, headers in
  headings with `aria-expanded`, and a height animation (CSS on the web, Animated on iOS and
  Android) that follows growing content; closed content is hidden from screen readers and Tab
  ([#92](https://github.com/ahmedgourmat/dazo-ui/issues/92)).
- `ListItem` and `ListGroup`: rows with leading and trailing content, pressable or a link (`href`:
  a real `<a>` on the web, `Linking` on iOS and Android, or Expo Router's `<Link asChild>`), a
  selected state and skeleton mode; groups with a title, a footer and lines between items
  ([#93](https://github.com/ahmedgourmat/dazo-ui/issues/93)).
- `dazo-ui/navigation`: `useNavigationTheme()` and `toNavigationTheme()` turn the dazo-ui theme
  into a React Navigation / Expo Router theme, so headers and tab bars match the app and follow dark
  mode. No dependency on React Navigation ([#94](https://github.com/ahmedgourmat/dazo-ui/issues/94)).
- A guide for Expo Router and React Navigation (in the docs site and the README), and
  `apps/router-example`, an Expo Router app that runs every case in it and is bundled in CI
  ([#94](https://github.com/ahmedgourmat/dazo-ui/issues/94)).
- `Slider`: one value, or a range with two thumbs (`range`). `step` handles fractions exactly.
  `onChange` fires per step while dragging and `onSlidingComplete` once on release. Dragging uses
  pointer events on the web and PanResponder on iOS and Android (a swipe across it still scrolls).
  The web has arrow, Page Up / Page Down, Home and End keys; screen readers get adjustable
  thumbs. Also vertical, sizes, right-to-left and FormField. No Animated on the web
  ([#95](https://github.com/ahmedgourmat/dazo-ui/issues/95)).
- `Combobox`: a text field whose list narrows as you type, ignoring case and accents. The list is
  virtualized (`FlatList`). Focus stays in the field (`aria-activedescendant` on the web).
  Supports server search (`filter={false}`, `onInputChange`, `loading`), `allowCustomValue` and
  input-method composition. On iOS and Android the list stays above the keyboard. It needs an
  OverlayHost ([#96](https://github.com/ahmedgourmat/dazo-ui/issues/96)).
- `OtpInput`: one-time codes and PINs, with one real text field behind the cells. Pasting, the
  iOS text-message suggestion, Android SMS autofill and the browser's one-time-code autofill
  work. `onComplete` fires once. The caret blinks, except with reduced motion
  ([#97](https://github.com/ahmedgourmat/dazo-ui/issues/97)).
- `DatePicker` (date, time, datetime): the browser's own input on the web. On iOS and Android it
  uses `communityDateTimePicker(DateTimePicker)` from @react-native-community/datetimepicker
  (no dependency): Android's system dialogs, and iOS's inline calendar in a Dialog. Dates are
  read and written in local time, never as UTC midnight, and kept between `minimumDate` and
  `maximumDate` ([#98](https://github.com/ahmedgourmat/dazo-ui/issues/98)).

### Changed

- Popover, Menu, Tooltip, Select and Combobox share a floating layer. It can now hold a list that
  scrolls itself, and on iOS and Android it can stay above the on-screen keyboard. This adds
  about 70 bytes to each of them on iOS and Android.

## [2.3.0] - 2026-12-02

### Added

- `Popover`: a panel anchored to its trigger, drawn in the nearest `OverlayHost`. It flips and
  shifts to stay inside the host, follows its trigger on scroll and resize, supports right-to-left
  layouts, and can match the trigger's width or scroll past a max height. Escape, Back or a press
  outside closes it; on the web that press still reaches its target
  ([#87](https://github.com/ahmedgourmat/dazo-ui/issues/87)).
- `Menu`, `Menu.Item` and `Menu.Separator`: a list of actions with icons, shortcut hints, a danger
  tone and disabled items. On the web, arrows, Home, End and typing move between items, and Tab
  closes it ([#88](https://github.com/ahmedgourmat/dazo-ui/issues/88)).
- `Tooltip`: shows on hover (after a delay) or keyboard focus on the web, and on a long press on
  iOS and Android. It stays while hovered and hides on Escape (WCAG 1.4.13); screen readers hear it
  as the trigger's description or hint ([#89](https://github.com/ahmedgourmat/dazo-ui/issues/89)).
- `Button` passes `onLongPress`, `aria-expanded`, `aria-haspopup`, `aria-controls`,
  `aria-describedby` and `accessibilityHint` to its pressable.

### Changed

- `Select` inside an `OverlayHost` opens its options in a panel under the field instead of a
  centered modal. Without a host it keeps the modal. On the web it now has full keyboard support:
  ArrowDown/ArrowUp open it, focus starts on the selected option, and arrows, Home, End and typing
  move between options ([#42](https://github.com/ahmedgourmat/dazo-ui/issues/42)).

## [2.2.0] - 2026-11-29

### Added

- `OverlayHost` and `Portal`: where overlays render. Wrap the screen or page that shows Dialogs or
  Sheets; they draw in a layer above its content, stack in opening order, and hide the content
  behind them from screen readers while open. It is not part of `ThemeProvider`
  ([#82](https://github.com/ahmedgourmat/dazo-ui/issues/82)).
- `Dialog`: a modal dialog with `title`, `description`, body and `actions`, sizes, and an `alert`
  mode. Focus is trapped and restored on the web; Escape and Android Back close it
  ([#83](https://github.com/ahmedgourmat/dazo-ui/issues/83)).
- `Toaster` and `useToast()`: toasts that live inside their Toaster. Tones, an action, auto-close
  paused on hover and focus, swipe to dismiss on iOS and Android, replace by id, and announcements
  for screen readers ([#84](https://github.com/ahmedgourmat/dazo-ui/issues/84)).
- `Sheet`: a panel from any side (`bottom`, `top`, `left`, `right`) with snap points and a drag
  handle on iOS and Android ([#85](https://github.com/ahmedgourmat/dazo-ui/issues/85)).
- `Alert`: an inline message with a tone icon and accent bar on a neutral surface, readable in
  every tone; a live region on Android and an announcement on iOS for danger
  ([#86](https://github.com/ahmedgourmat/dazo-ui/issues/86)).
- The overlays animate with CSS on the web and `Animated` on iOS and Android, so they add no
  `Animated` to web bundles, and they don't animate when the user asks for reduced motion.

### Changed

- `react-dom` is an optional peer dependency (web only), used by the web portal.

## [2.1.0] - 2026-11-28

### Added

- `Textarea`: a multiline field with Input's look. It grows between `rows` and `maxRows`, and `showCount`
  shows a character count linked to the field ([#69](https://github.com/ahmedgourmat/dazo-ui/issues/69)).
- `Switch`: an on/off toggle, controlled or uncontrolled, with a `role="switch"`, Space key support and an
  animated thumb that respects reduced motion ([#70](https://github.com/ahmedgourmat/dazo-ui/issues/70)).
- `Spinner`: a themed loading indicator, announced with its label ([#71](https://github.com/ahmedgourmat/dazo-ui/issues/71)).
- `Progress`: a progress bar for known and unknown progress ([#73](https://github.com/ahmedgourmat/dazo-ui/issues/73)).
- `Badge`: a status label in five tones and three variants ([#74](https://github.com/ahmedgourmat/dazo-ui/issues/74)).
- `Avatar`: an image with an initials fallback ([#75](https://github.com/ahmedgourmat/dazo-ui/issues/75)).
- `Divider`: a horizontal, vertical or labelled separator ([#76](https://github.com/ahmedgourmat/dazo-ui/issues/76)).
- Theme colors `dangerForeground`, `successForeground`, `warningForeground` and `infoForeground`, for
  text on a status color, checked to reach 4.5:1 in both modes.
- `Skeleton`: wrap a screen in `<Skeleton loading>` and every dazo-ui component inside draws a
  placeholder in its exact size and shape, with no layout jump when the content arrives. It also works
  as a standalone block (`width`/`height`, `circle`, `lines`). `useSkeleton()` lets your own
  components draw a placeholder ([#72](https://github.com/ahmedgourmat/dazo-ui/issues/72)).
- `FormField`: a label, helper text and error around any control, with the accessibility wiring
  done for you (labelled by, described by, invalid, required, disabled; errors announced). Every
  control reads it, and `useFormField()` lets your own controls do the same
  ([#68](https://github.com/ahmedgourmat/dazo-ui/issues/68)).
- Prop types for every new component, and the `Tone` type.
- `testID` on every component, set on the same element as its `ref`, so Detox, Maestro and Playwright
  (`data-testid` on the web) can find it. Button, Checkbox, Container, FileInput, RadioGroup, Select,
  Table and Text didn't accept it before ([#79](https://github.com/ahmedgourmat/dazo-ui/issues/79)).
- Checkbox, RadioGroup and Select work uncontrolled: `defaultChecked` (Checkbox) and `defaultValue`
  (RadioGroup, Select) set the starting state, and the component keeps it from there. Before, they changed
  only when the app passed a new `checked` / `value`. A controlled RadioGroup or Select also takes
  `value={null}` to clear the selection ([#80](https://github.com/ahmedgourmat/dazo-ui/issues/80)).
- Server rendering without an unstyled flash ([#77](https://github.com/ahmedgourmat/dazo-ui/issues/77)):
  - `dazo-ui/next`: `<DazoStyles />` for the Next.js App Router. Put it in the root layout and pages
    arrive styled, before JavaScript loads.
  - `dazo-ui/server`: `getStyleElement()` and `getStyleSheet()` for any other server renderer (the
    Pages Router's `_document`, Remix, your own `renderToString`).
  - Both are web-only and take an optional CSP `nonce`. `next` is an optional peer dependency, and
    the React Native bundle doesn't change.

### Fixed

- Checkbox centers its row in its 44-point touch height, instead of leaving the extra space below it.
- Table fills its container's width when `horizontalScroll` is on, instead of shrinking to its
  columns ([#99](https://github.com/ahmedgourmat/dazo-ui/pull/99)).
- Progress is one accessibility element on iOS and Android, so VoiceOver and TalkBack stop on it and
  read its value. Before, they skipped it ([#81](https://github.com/ahmedgourmat/dazo-ui/issues/81)).

## [2.0.0] - 2026-11-26

The first version built on the Dazo UI design system, with a new monochrome
look, design tokens, accessibility built in, and a much smaller package. See
[Upgrading from 1.x](#upgrading-from-1x) below.

### Breaking changes

- **`Icon` is removed**, together with the `lucide-react`, `lucide-react-native`
  and `react-native-svg` peer dependencies. It loaded every Lucide icon at startup
  ([#35](https://github.com/ahmedgourmat/dazo-ui/issues/35)) and forced web apps to
  install the native icon package ([#25](https://github.com/ahmedgourmat/dazo-ui/issues/25)).
  Components that show icons (`leftIcon`, `rightIcon`, `icon`) accept any React node.
- **New default look.** `primary` is near-black (near-white in dark mode) instead
  of purple; radius `sm` / `md` / `lg` are 4 / 8 / 12 (were 2 / 4 / 8); the type
  scale is 12 / 14 / 16 / 18 / 20 / 24 (was 11 / 13 / 15 / 17 / 20 / 24); inputs,
  selects and file inputs are 40 high (were 48); buttons and tables use borders
  instead of shadows.
- **Only the built package is published**, with an `exports` map. Deep imports
  such as `dazo-ui/components/Button` no longer resolve; import from `dazo-ui`.
  Web and native builds are separate and chosen by your bundler
  ([#24](https://github.com/ahmedgourmat/dazo-ui/issues/24),
  [#28](https://github.com/ahmedgourmat/dazo-ui/issues/28),
  [#52](https://github.com/ahmedgourmat/dazo-ui/issues/52)).
- **`Text` `lines` limits lines** instead of splitting the text into words
  ([#38](https://github.com/ahmedgourmat/dazo-ui/issues/38)).
- **`Checkbox` is a plain function component** taking `ref` as a prop (it was a
  `forwardRef` component). This matters only for code that refers to its type.

### Deprecated

These names still work and always equal their replacements; overriding either
one changes both. They will be removed in a future major version.

| Deprecated                                  | Use instead                |
| ------------------------------------------- | -------------------------- |
| `colors.backgroundSurface`                  | `colors.surface`           |
| `colors.backgroundSunken`                   | `colors.surfaceMuted`      |
| `colors.textPrimary`                        | `colors.foreground`        |
| `colors.textSecondary`                      | `colors.foregroundMuted`   |
| `colors.textDisabled`                       | `colors.foregroundSubtle`  |
| `colors.textInverse`                        | `colors.primaryForeground` |
| `colors.primaryLight`, `colors.primaryDark` | `colors.primary`           |
| `fontSize.md`                               | `fontSize.base`            |
| `fontSize.xxl`                              | `fontSize['2xl']`          |

### Added

- **Design tokens:**
  - 20 semantic color roles for light and dark mode, and contrast checked against WCAG 2.2 AA in the tests.
  - A type scale with matching line heights (`leading`), a `semibold` weight, and the full 4px spacing scale (`space`).
  - Tokens for radius, border width, control height, icon size, shadow levels and motion.
- **Accent palettes:** `<ThemeProvider accent="blue" | "green" | "violet" | "orange">`,
  or your own shades. The raw values are exported as `palette` and `accentPalettes`.
- **Style props:** `shadow="sm" | "md" | "lg" | "xl"` on every component, and
  `borderWidth="thin" | "medium"`. `<Text color="danger">` accepts theme color names.
- **Button:** a `secondary` variant and an `xl` size.
- **Input, Select and FileInput:** a `size` prop (`sm` 32 · `md` 40 · `lg` 48 · `xl` 56).
- **Input:** an `invalid` prop, which draws a danger edge and sets `aria-invalid`.
- **Refs:** every component takes a `ref`. Input's ref is the TextInput, so you can
  `focus()` the next field ([#48](https://github.com/ahmedgourmat/dazo-ui/issues/48)).
- **FileInput:**
  - An `expoDocumentPicker` adapter for iOS and Android.
  - `PickedFile.file`, the browser `File`, on web.
  - The `FilePicker` and `FilePickerOptions` types ([#40](https://github.com/ahmedgourmat/dazo-ui/issues/40)).
- **RadioGroup:** an `accessibilityLabel` prop.
- **`useReducedMotion()`:** components skip their animations when the user asks for less motion.
- **Accessibility** ([#33](https://github.com/ahmedgourmat/dazo-ui/issues/33),
  [#34](https://github.com/ahmedgourmat/dazo-ui/issues/34)):
  - Roles and states on every control, and Space activates checkboxes and radios on web.
  - A keyboard focus ring on web, and 44-point touch areas on iOS and Android.
  - The selected Select option has a checkmark, so color isn't the only signal.
- **Interaction states:** hover on web, pressed, and a consistent disabled look (50% opacity).
- **Exported types:** `Theme`, `ThemeColors`, `ThemeMode`, `ThemeAccent`, `AccentName`,
  `AccentPalette`, `ControlSize`, `FontSizeKey`, `ShadowKey` and `SpaceStep`.

### Changed

- **Peer dependencies:** `react` is now `>=19.0.0` (was `>=19.2.4`), and `expo-document-picker`
  is no longer a peer dependency ([#26](https://github.com/ahmedgourmat/dazo-ui/issues/26)).
- **Button:** one implementation for every platform. On web it still renders a real
  `<button>`, and it no longer ships web-only code to iOS and Android
  ([#30](https://github.com/ahmedgourmat/dazo-ui/issues/30)).
- **Style props** are resolved once per theme and cached ([#36](https://github.com/ahmedgourmat/dazo-ui/issues/36)).
- **Web font stack:** `Inter, ui-sans-serif, system-ui, …, sans-serif`. iOS and Android use the
  system font.
- **Package size:** 1.0.2 shipped 609 files (17.9 MB unpacked, including the source code).
  2.0.0 ships only the built files, about 8.5 kB minified and brotlied for the whole library.

### Fixed

- Button sizes fit their padding and text ([#29](https://github.com/ahmedgourmat/dazo-ui/issues/29)).
- A partial `theme` override no longer wipes the rest of its section ([#31](https://github.com/ahmedgourmat/dazo-ui/issues/31)).
- Checkbox applies all style props and resolves theme tokens ([#32](https://github.com/ahmedgourmat/dazo-ui/issues/32)).
- Every Select option can be reached, not only the first six or so ([#27](https://github.com/ahmedgourmat/dazo-ui/issues/27)).
- Input no longer passes layout props to the TextInput ([#39](https://github.com/ahmedgourmat/dazo-ui/issues/39)).
- FileInput works on iOS and Android, and frees the object URLs it creates on web ([#40](https://github.com/ahmedgourmat/dazo-ui/issues/40)).
- The default font family is a real system font instead of the invalid `'system'` ([#41](https://github.com/ahmedgourmat/dazo-ui/issues/41)).
- `require('dazo-ui')` on web loads the web build ([#24](https://github.com/ahmedgourmat/dazo-ui/issues/24)).

### Upgrading from 1.x

1. **If you used `Icon`:** import icons from your icon library directly and pass them to `leftIcon`, `rightIcon` or `icon`:
   ```tsx
   import { Plus } from "lucide-react-native"; // or lucide-react on web, or any other icon library
   <Button label="Add" leftIcon={<Plus size={16} />} />;
   ```
   You can then remove `react-native-svg` and the Lucide packages if nothing else uses them.
2. **If you deep-imported files** (`dazo-ui/components/...`): import from `dazo-ui` instead.
3. **To keep the old purple primary color:**
   ```tsx
   <ThemeProvider theme={{ colors: { primary: '#9333EA' } }}>
   ```
   Or pick an accent with `accent="violet"`.
4. **Old color and font-size names keep working.** Move to the new names when convenient (see Deprecated above).

## [1.0.2] - 2026-04-11

### Added

- Documentation in the README.
- `Text` accepts a `fontSize` prop.

## [1.0.1] - 2026-04-10

### Added

- More style props on `Container` and `Text`: position, size, flex, border and
  shadow props, all resolved through the shared style-props hook.

### Changed

- The package and every import use the name `dazo-ui` (was `dazo`).

## [1.0.0] - 2026-04-06

### Added

- First release, with these components: `Button`, `Checkbox`, `Container`,
  `FileInput`, `Icon`, `Input`, `RadioGroup`, `Select`, `Table` and `Text`.
- `ThemeProvider` with light, dark and system color schemes and theme overrides,
  plus `useTheme`, `lightTheme` and `darkTheme`.
- Style props (`padding="md"`, `backgroundColor="primary"`, …) that resolve theme tokens.

[Unreleased]: https://github.com/ahmedgourmat/dazo-ui/compare/v3.0.0...HEAD
[3.0.0]: https://github.com/ahmedgourmat/dazo-ui/compare/v2.4.1...v3.0.0
[2.4.1]: https://github.com/ahmedgourmat/dazo-ui/compare/v2.4.0...v2.4.1
[2.4.0]: https://github.com/ahmedgourmat/dazo-ui/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/ahmedgourmat/dazo-ui/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/ahmedgourmat/dazo-ui/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/ahmedgourmat/dazo-ui/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/ahmedgourmat/dazo-ui/compare/v1.0.2...v2.0.0
[1.0.2]: https://github.com/ahmedgourmat/dazo-ui/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/ahmedgourmat/dazo-ui/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/ahmedgourmat/dazo-ui/releases/tag/v1.0.0
