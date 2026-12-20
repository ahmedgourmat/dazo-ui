# Platform split: inventory

One row per library source file in `src/` (tests, `src/test`, `src/scripts` and config files left out). Made in Phase 0 from the working tree on 2026-12-09, which includes the unreleased 2.4.1 work (the Progress bar, Skeleton pulse and Switch thumb `.web` files). Each component commit updates its rows.

**Kinds**

| Kind | Meaning |
|---|---|
| Shared | No platform suffix. Must not import `react-native` (not even types) or touch the DOM. |
| Shared-types-only | Shared, and only needs its `react-native` *type* imports replaced by the Dazo types (`styles/style.types.ts`). No split. |
| Split | Becomes (or is half of) a `.web` / `.native` pair with no base file. Logic both halves need moves to a shared `<name>.logic.ts`. |
| Rename-base-to-native | The base file of an existing pair: `git mv foo.ts foo.native.ts`, no other change. |
| Web-only | A file only web variants use (style sheets, DOM helpers): no `.native` twin, imported only by `.web` files. |
| Native-only | A helper only the native half uses: `git mv foo.ts foo.native.ts` when its component splits, no `.web` twin. Only `.native` files may import it; `check-platform-builds.js` fails if a shared file does. |

**Counts:** 187 files. 65 Shared, 38 Shared-types-only, 59 Split (21 of them `.web` files that already exist), 21 Rename-base-to-native, 4 Native-only.

**`react-native` today:** 67 files import values from it, 45 more import only types. 10 of the 21 `.web` files still import it. There are 35 platform checks (34 `Platform.OS`, 1 `Platform.select`) in 22 files; after the split they may only appear in `.native` files.

**Phase 1 (done):** rows marked `done` changed in Phase 1; rows added in Phase 1 are at the end of the table.

**Phase 5 (done):** dazo-ui/server and dazo-ui/next are deprecated no-ops; components, providers and the modules that create a context start with `'use client'`; the navigation subpath was already shared.

**Phases 2 to 4 (done):** every component is split. A row's file column shows what the file became (`foo.native.tsx + foo.web.tsx`); files added in these phases are at the very end, with "—" as their kind today. Web-only files (`*.web.ts` with no twin, like the style sheets) are imported only by web files; `check-platform-builds.js` checks that.

**Phase** is when the row changes: 1 foundations (types, renames, theme, hooks), 2 display, 3 form controls (and `primitives/`, used by Accordion, Tabs and SegmentedControl), 4 overlays, 5 subpaths, — nothing to do.

| File | Kind today | Target | Phase | Reason |
|---|---|---|---|---|
| `components/Accordion/accordion.native.tsx` + `components/Accordion/accordion.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Accordion/accordion.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Accordion/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Alert/alert.native.tsx` + `components/Alert/alert.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `AccessibilityInfo`, `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Alert/alert.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Alert/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Alert/tone-icon.native.tsx` + `components/Alert/tone-icon.web.tsx` | Shared | Split | done | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/Avatar/avatar.native.tsx` + `components/Avatar/avatar.web.tsx` | Shared | Split | done | Renders `Image`, `Text`, `View`; uses `StyleSheet`. |
| `components/Avatar/avatar.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Avatar/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Badge/badge.native.tsx` + `components/Badge/badge.web.tsx` | Shared | Split | done | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/Badge/badge.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Badge/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Button/button.hooks.native.ts` | Shared | Native-only | done | Builds React Native style objects (hovered, pressed, focused, `hitSlop`); the web Button uses CSS instead. |
| `components/Button/button.native.tsx` + `components/Button/button.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `ActivityIndicator`, `View`; uses `StyleSheet`. |
| `components/Button/button.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Button/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Checkbox/checkbox.hooks.native.ts` | Shared | Native-only | done | Builds React Native style objects; the web Checkbox uses CSS instead. |
| `components/Checkbox/checkbox.native.tsx` + `components/Checkbox/checkbox.web.tsx` | Shared | Split | done | Renders `Pressable`, `View`, `Text`; uses `StyleSheet`. |
| `components/Checkbox/checkbox.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Checkbox/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Combobox/combobox.native.tsx` + `components/Combobox/combobox.web.tsx` | Shared | Split | done | Renders `ActivityIndicator`, `FlatList`, `Pressable`, `Text`, `TextInput`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Combobox/combobox.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Combobox/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Container/container.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Container/index.tsx` | Shared | Split | done | Renders `View`, `ScrollView`; uses `StyleSheet`. |
| `components/DatePicker/community-picker.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/DatePicker/date-picker-skeleton.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `components/DatePicker/date-picker.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `date-picker.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/DatePicker/date-picker.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/DatePicker/date-picker.web.tsx` | Web | Split | done | Web half; still renders `Pressable`, `Text`, `View`: rewrite with HTML and CSS. |
| `components/DatePicker/dates.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/DatePicker/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Dialog/dialog.native.tsx` + `components/Dialog/dialog.web.tsx` | Shared | Split | done | Renders `KeyboardAvoidingView`, `ScrollView`, `Text`, `View`; uses `AccessibilityInfo`, `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Dialog/dialog.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Dialog/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Divider/divider.native.tsx` + `components/Divider/divider.web.tsx` | Shared | Split | done | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/Divider/divider.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Divider/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/FileInput/expoDocumentPicker.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/FileInput/file-input.native.tsx` + `components/FileInput/file-input.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; touches the DOM (`document`); 1 `Platform.OS` check. |
| `components/FileInput/file-input.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/FileInput/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/FormField/form-field.context.ts` | Shared | Shared | done | Phase 1: checks `isWeb` instead of `Platform.OS`. |
| `components/FormField/form-field.native.tsx` + `components/FormField/form-field.web.tsx` | Shared | Split | done | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/FormField/form-field.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/FormField/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Input/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Input/input.hooks.native.ts` | Shared | Native-only | done | Builds React Native style objects; the web Input uses CSS instead. |
| `components/Input/input.native.tsx` + `components/Input/input.web.tsx` | Shared | Split | done | Renders `TextInput`, `View`; uses `StyleSheet`. |
| `components/Input/input.type.ts` | Shared | Shared-types-only | done | Replace `StyleProp`, `TextInputProps`, `TextStyle`, `ViewStyle`, `TextInput` with `DazoStyleProp`, (review `TextInputProps`), `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/ListItem/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/ListItem/list-item.native.tsx` + `components/ListItem/list-item.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `Linking`, `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/ListItem/list-item.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Menu/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Menu/menu.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Menu/menu.native.tsx` + `components/Menu/menu.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Menu/menu.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/OtpInput/caret.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `caret.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/OtpInput/caret.native.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/OtpInput/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/OtpInput/otp-input.native.tsx` + `components/OtpInput/otp-input.web.tsx` | Shared | Split | done | Renders `Text`, `TextInput`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/OtpInput/otp-input.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Overlay/backdrop.native.tsx` + `components/Overlay/backdrop.web.tsx` | Shared | Split | done | Renders `Pressable`; uses `StyleSheet`. |
| `components/Overlay/escape-stack.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Overlay/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Overlay/merge-refs.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Overlay/modal.native.ts` | Native (pair) | Native (pair) | done | Renamed from `modal.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Overlay/modal.web.ts` | Web | Split | done | Web half; already free of react-native. |
| `components/Overlay/motion.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `motion.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Overlay/motion.web.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Overlay/overlay-host.native.tsx` + `components/Overlay/overlay-host.web.tsx` | Shared | Split | done | Renders `View`; uses `StyleSheet`. |
| `components/Overlay/overlay.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Overlay/portal.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `portal.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Overlay/portal.web.tsx` | Web | Split | done | Web half; already free of react-native. |
| `components/Overlay/presence.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/floating-content.native.tsx` + `components/Popover/floating-content.web.tsx` | Shared | Split | done | Renders `Pressable`, `ScrollView`; uses `I18nManager`, `Platform`, `StyleSheet`; 3 `Platform.OS` checks. |
| `components/Popover/floating.native.ts` | Native (pair) | Native (pair) | done | Renamed from `floating.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Popover/floating.web.ts` | Web | Split | done | Web half; already free of react-native. |
| `components/Popover/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Popover/keyboard-top.native.ts` | Native (pair) | Native (pair) | done | Renamed from `keyboard-top.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Popover/keyboard-top.web.ts` | Web | Split | done | Web half; already free of react-native. |
| `components/Popover/measure.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/popover.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/popover.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Popover/position.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/trigger.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Progress/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Progress/progress-bar.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `progress-bar.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Progress/progress-bar.native.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Progress/progress.constants.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Progress/progress.native.tsx` + `components/Progress/progress.web.tsx` | Shared | Split | done | Renders `View`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Progress/progress.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Radio/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Radio/radio.native.tsx` + `components/Radio/radio.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `StyleSheet`. |
| `components/Radio/radio.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/SegmentedControl/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/SegmentedControl/segmented-control.native.tsx` + `components/SegmentedControl/segmented-control.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `StyleSheet`. |
| `components/SegmentedControl/segmented-control.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Select/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Select/select.native.tsx` + `components/Select/select.web.tsx` | Shared | Split | done | Renders `FlatList`, `Modal`, `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Select/select.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Sheet/drag-frame.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `drag-frame.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Sheet/drag-frame.native.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Sheet/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Sheet/sheet.native.tsx` + `components/Sheet/sheet.web.tsx` | Shared | Split | done | Renders `KeyboardAvoidingView`, `ScrollView`, `Text`, `View`; uses `AccessibilityInfo`, `Dimensions`, `Platform`, `StyleSheet`; 3 `Platform.OS` checks. |
| `components/Sheet/sheet.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Skeleton/field-skeleton.native.tsx` + `components/Skeleton/field-skeleton.web.tsx` | Shared | Shared-types-only | done | Replace `StyleProp`, `ViewStyle` with `DazoStyleProp`, `DazoViewStyle`. |
| `components/Skeleton/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Skeleton/pulse.native.ts` | Native (pair) | Native (pair) | done | Renamed from `pulse.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Skeleton/pulse.native.ts` | Web | Split | done | Web half (no-op pulse); drop the `Animated` type import. |
| `components/Skeleton/skeleton-box.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `skeleton-box.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Skeleton/skeleton-box.web.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Skeleton/skeleton-color.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Skeleton/skeleton.context.ts` | Shared | Shared-types-only | done | Type-imports `Animated` for the pulse value; type it as an opaque value so the context stays shared. |
| `components/Skeleton/skeleton.native.tsx` + `components/Skeleton/skeleton.web.tsx` | Shared | Split | done | Renders `View`; uses `Platform`; 1 `Platform.OS` check. |
| `components/Skeleton/skeleton.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Skeleton/with-skeleton.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `components/Slider/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Slider/slider.native.tsx` + `components/Slider/slider.web.tsx` | Shared | Split | done | Renders `Text`, `View`; uses `I18nManager`, `Platform`, `StyleSheet`; touches the DOM (`getComputedStyle`); 4 `Platform.OS` checks. |
| `components/Slider/slider.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Slider/slider.utils.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Slider/use-slider-drag.native.ts` | Native (pair) | Native (pair) | done | Renamed from `use-slider-drag.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Slider/use-slider-drag.web.ts` | Web | Split | done | Web half; already free of react-native. |
| `components/Spinner/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Spinner/spinner.native.tsx` + `components/Spinner/spinner.web.tsx` | Shared | Split | done | Renders `ActivityIndicator`, `View`; uses `StyleSheet`. |
| `components/Spinner/spinner.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Switch/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Switch/switch-thumb.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `switch-thumb.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Switch/switch-thumb.native.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Switch/switch.native.tsx` + `components/Switch/switch.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `StyleSheet`. |
| `components/Switch/switch.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Table/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Table/table.native.tsx` + `components/Table/table.web.tsx` | Shared | Split | done | Renders `ScrollView`, `Text`, `View`; uses `StyleSheet`. |
| `components/Table/table.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Tabs/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Tabs/tabs.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Tabs/tabs.native.tsx` + `components/Tabs/tabs.web.tsx` | Shared | Split | done | Renders `Pressable`, `ScrollView`, `Text`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Tabs/tabs.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Text/index.tsx` | Shared | Split | done | Renders `RNText`; uses `StyleSheet`. |
| `components/Text/text.hooks.native.ts` | Shared | Native-only | done | Builds React Native text styles; the web Text uses CSS classes instead. |
| `components/Text/text.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Textarea/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Textarea/textarea.native.tsx` + `components/Textarea/textarea.web.tsx` | Shared | Split | done | Renders `Text`, `TextInput`, `View`; uses `StyleSheet`. |
| `components/Textarea/textarea.type.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Toast/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Toast/swipe.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `swipe.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Toast/swipe.native.tsx` | Web | Split | done | Web half; already free of react-native. |
| `components/Toast/toast.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Toast/toast.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `components/Toast/toaster.native.tsx` + `components/Toast/toaster.web.tsx` | Shared | Split | done | Renders `Pressable`, `Text`, `View`; uses `AccessibilityInfo`, `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Tooltip/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Tooltip/tooltip-trigger.native.ts` | Native (pair) | Native (pair) | done | Renamed from `tooltip-trigger.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `components/Tooltip/tooltip-trigger.web.ts` | Web | Split | done | Web half; already free of react-native. |
| `components/Tooltip/tooltip.native.tsx` + `components/Tooltip/tooltip.web.tsx` | Shared | Split | done | Renders `Text`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Tooltip/tooltip.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `hooks/common.hooks.native.ts` | Shared (React Native) | Native-only | done | Phase 1: the rules table moved to `style-rules.ts`. Becomes `style-props.native.ts` once no shared component imports it. |
| `hooks/controllable.ts` | Shared | Shared | — | No react-native and no DOM. |
| `hooks/field.hooks.native.ts` | Shared | Shared-types-only | done | Replace `Insets`, `TextStyle`, `ViewStyle` with a shared insets type, `DazoTextStyle`, `DazoViewStyle`. |
| `hooks/focusVisible.native.ts` | Native (pair) | Native (pair) | done | Renamed from `focusVisible.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `hooks/focusVisible.web.ts` | Web | Split | done | Web half; free of react-native. The web components draw their ring with :focus-visible; only the Tooltip trigger still uses it, to tell keyboard focus from a click. |
| `hooks/keyboard.ts` | Shared | Shared | done | Phase 1: checks `isWeb` instead of `Platform.OS`. |
| `hooks/motion.native.ts` | Native (pair) | Native (pair) | done | Phase 1: `motion.web.ts` reads `prefers-reduced-motion` with matchMedia. |
| `hooks/roving-focus.native.ts` | Native (pair) | Native (pair) | done | Renamed from `roving-focus.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `hooks/roving-focus.web.ts` | Web | Split | done | Web half; follows the nearest `dir` (Phase 1). |
| `index.ts` | Shared | Shared | done | Public entry: re-exports only. |
| `navigation/index.ts` | Shared | Shared | done | Phase 1: the system font moved to the `system-font` pair. |
| `primitives/collapse.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `collapse.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `primitives/collapse.web.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `primitives/indicator.native.tsx` | Native (pair) | Native (pair) | done | Renamed from `indicator.tsx` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `primitives/indicator.web.tsx` | Web | Split | done | Web half; still renders `View`: rewrite with HTML and CSS. |
| `providers/index.ts` | Shared | Shared | — | Re-exports only. |
| `providers/Theme/mergeTheme.ts` | Shared | Shared | — | No react-native and no DOM. |
| `providers/Theme/Theme.context.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `providers/Theme/Theme.provider.native.tsx` | Native (pair) | Native (pair) | done | Phase 1: the theme logic moved to `Theme.logic.ts`; `Theme.provider.web.tsx` also renders the CSS variables. |
| `server/index.tsx` | Shared | Shared | done | Reads react-native-web's collected CSS through `StyleSheet`; becomes a `@deprecated` no-op (Phase 5). |
| `server/next.tsx` | Shared | Shared | done | Calls `getStyleSheet()`; becomes a `@deprecated` no-op (Phase 5). |
| `styles/color.ts` | Shared | Shared | — | No react-native and no DOM. |
| `styles/commonStyling.type.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `styles/index.ts` | Shared | Shared | — | Re-exports only. |
| `styles/interaction.native.ts` | Shared | Shared-types-only | done | Replace `ViewStyle` with `DazoViewStyle`. |
| `styles/shadow.native.ts` | Native (pair) | Native (pair) | done | Renamed from `shadow.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `styles/shadow.web.ts` | Web | Split | done | Web half; typed with the Dazo types (Phase 1). |
| `styles/systemFont.native.ts` | Native (pair) | Native (pair) | done | Renamed from `systemFont.ts` in Phase 1; its shared types moved to a `.type.ts` file where the `.web` half needed them. |
| `styles/systemFont.web.ts` | Web | Split | done | Web half; free of react-native. |
| `styles/theme.ts` | Shared | Shared | done | React Native types replaced by the Dazo types in Phase 1. |
| `styles/tokens.ts` | Shared | Shared | — | No react-native and no DOM. |
| `hooks/platform.web.ts` | Web (pair) | Web (pair) | done | Added in Phase 1. `isWeb = true`. |
| `hooks/platform.native.ts` | Native (pair) | Native (pair) | done | Added in Phase 1. `isWeb = false`. |
| `hooks/motion.web.ts` | Web (pair) | Web (pair) | done | Added in Phase 1. `useReducedMotion` from `prefers-reduced-motion`. |
| `hooks/color-scheme.web.ts` | Web (pair) | Web (pair) | done | Added in Phase 1. `useColorScheme` from `prefers-color-scheme`, null on the server. |
| `hooks/color-scheme.native.ts` | Native (pair) | Native (pair) | done | Added in Phase 1. `useColorScheme` from React Native. |
| `hooks/direction.web.ts` | Web (pair) | Web (pair) | done | Added in Phase 1. `isRightToLeft(node)` from the CSS direction. |
| `hooks/direction.native.ts` | Native (pair) | Native (pair) | done | Added in Phase 1. `isRightToLeft` from `I18nManager`. |
| `hooks/style-rules.ts` | Shared | Shared | done | Added in Phase 1. The style-prop rules table both platforms read. |
| `hooks/style-props.web.ts` | Web only | Web only | done | Added in Phase 1. Style props as inline CSS with the theme variables. |
| `hooks/roving-focus.type.ts` | Shared | Shared | done | Added in Phase 1. `RovingFocusOptions`. |
| `navigation/system-font.web.ts` | Web (pair) | Web (pair) | done | Added in Phase 1. System font stack for React Navigation themes. |
| `navigation/system-font.native.ts` | Native (pair) | Native (pair) | done | Added in Phase 1. System font names for iOS and Android. |
| `providers/Theme/Theme.logic.ts` | Shared | Shared | done | Added in Phase 1. Theme resolution both providers use. |
| `providers/Theme/Theme.provider.web.tsx` | Web (pair) | Web (pair) | done | Added in Phase 1. Theme context plus the CSS variables in a `<style precedence>`. |
| `styles/style.types.ts` | Shared | Shared | done | Added in Phase 1. `DazoViewStyle`, `DazoTextStyle`, `DazoStyleProp`, `HostHandle`, `ScrollHandle`. |
| `styles/css-vars.ts` | Shared | Shared | done | Added in Phase 1. `themeToCssVars`, `themeStyleSheet`. |
| `styles/shadow.type.ts` | Shared | Shared | done | Added in Phase 1. `ShadowKey`. |
| `components/OtpInput/caret.type.ts` | Shared (React Native types) | Shared | with its component | Added in Phase 1. Props both halves use. Switch to the Dazo types when its component splits. |
| `components/Overlay/motion.type.ts` | Shared (React Native types) | Shared | with its component | Added in Phase 1. Props both halves use. Switch to the Dazo types when its component splits. |
| `components/Popover/floating.type.ts` | Shared | Shared | done | Added in Phase 1. Props both halves use. |
| `components/Progress/progress-bar.type.ts` | Shared (React Native types) | Shared | with its component | Added in Phase 1. Props both halves use. Switch to the Dazo types when its component splits. |
| `components/Sheet/drag-frame.type.ts` | Shared (React Native types) | Shared | with its component | Added in Phase 1. Props both halves use. Switch to the Dazo types when its component splits. |
| `components/Skeleton/skeleton-box.type.ts` | Shared (React Native types) | Shared | with its component | Added in Phase 1. Props both halves use. Switch to the Dazo types when its component splits. |
| `components/Slider/use-slider-drag.type.ts` | Shared | Shared | done | Added in Phase 1. Props both halves use. |
| `components/Switch/switch-thumb.type.ts` | Shared (React Native types) | Shared | with its component | Added in Phase 1. Props both halves use. Switch to the Dazo types when its component splits. |
| `primitives/collapse.type.ts` | Shared | Shared | done | Added in Phase 1. Props both halves use. |
| `primitives/indicator.type.ts` | Shared (React Native types) | Shared | with its component | Added in Phase 1. Props both halves use. Switch to the Dazo types when its component splits. |
| `components/Accordion/accordion.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Alert/alert.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Avatar/avatar.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Badge/badge.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Button/button.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Checkbox/checkbox.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Combobox/combobox.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Container/container.native.tsx` | — | Split | done | The component moved out of index.tsx, which only re-exports now. |
| `components/Container/container.web.tsx` | — | Split | done | The web variant of the component that was in index.tsx. |
| `components/Divider/divider.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Input/input.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Input/text-field.type.ts` | — | Shared | done | The text field props that work on iOS, Android and the web (Input, Textarea); public types. |
| `components/Input/text-field.web.ts` | — | Web-only | done | Maps the shared text field props to HTML attributes and handlers. |
| `components/ListItem/list-item.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/OtpInput/otp-input.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Popover/in-window.native.ts` | — | Split | done | Where an element is in the window: getBoundingClientRect on the web, measureInWindow on iOS and Android. |
| `components/Popover/in-window.web.ts` | — | Split | done | Where an element is in the window: getBoundingClientRect on the web, measureInWindow on iOS and Android. |
| `components/Radio/radio.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Sheet/sheet.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Slider/slider.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Table/table.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Table/table.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Tabs/tabs.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Text/text.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Text/text.native.tsx` | — | Split | done | The component moved out of index.tsx, which only re-exports now. |
| `components/Text/text.styles.web.ts` | — | Web-only | done | The web variant's style sheet: CSS built from the theme variables. |
| `components/Text/text.web.tsx` | — | Split | done | The web variant of the component that was in index.tsx. |
| `components/Toast/toast.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `components/Tooltip/tooltip.logic.ts` | — | Shared | done | Logic both variants call (state, keys, values). |
| `hooks/field-size.ts` | — | Shared | done | VALUE_SIZE, shared by the field variants on both platforms. |
| `hooks/press.web.ts` | — | Web-only | done | onPress / onLongPress and Enter / Space as DOM handlers for the web components. |
| `primitives/spin.web.tsx` | — | Web-only | done | The ActivityIndicator ring, drawn with SVG and a CSS animation (Spinner, Button, Combobox). |
| `providers/Theme/Theme.scope.ts` | — | Shared | done | The nearest ThemeProvider's CSS variable scope, so web portals keep it. |
| `styles/css.web.tsx` | — | Web-only | done | What every web component uses: React Native's View and Text defaults as CSS, toCss(), the <style> helper. |
| `styles/picker-field.web.ts` | — | Web-only | done | The box shared by the web fields that open something (Select, FileInput, DatePicker). |
