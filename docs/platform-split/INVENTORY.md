# Platform split: inventory

One row per library source file in `src/` (tests, `src/test`, `src/scripts` and config files left out). Made in Phase 0 from the working tree on 2026-12-09, which includes the unreleased 2.4.1 work (the Progress bar, Skeleton pulse and Switch thumb `.web` files). Each component commit updates its rows.

**Kinds**

| Kind | Meaning |
|---|---|
| Shared | No platform suffix. Must not import `react-native` (not even types) or touch the DOM. |
| Shared-types-only | Shared, and only needs its `react-native` *type* imports replaced by the Dazo types (`styles/style.types.ts`). No split. |
| Split | Becomes (or is half of) a `.web` / `.native` pair with no base file. Logic both halves need moves to a shared `<name>.logic.ts`. |
| Rename-base-to-native | The base file of an existing pair: `git mv foo.ts foo.native.ts`, no other change. |
| Native-only | A helper only the native half uses: `git mv foo.ts foo.native.ts` when its component splits, no `.web` twin. Only `.native` files may import it; `check-platform-builds.js` fails if a shared file does. |

**Counts:** 187 files. 65 Shared, 38 Shared-types-only, 59 Split (21 of them `.web` files that already exist), 21 Rename-base-to-native, 4 Native-only.

**`react-native` today:** 67 files import values from it, 45 more import only types. 10 of the 21 `.web` files still import it. There are 35 platform checks (34 `Platform.OS`, 1 `Platform.select`) in 22 files; after the split they may only appear in `.native` files.

**Phase** is when the row changes: 1 foundations (types, renames, theme, hooks), 2 display, 3 form controls (and `primitives/`, used by Accordion, Tabs and SegmentedControl), 4 overlays, 5 subpaths, — nothing to do.

| File | Kind today | Target | Phase | Reason |
|---|---|---|---|---|
| `components/Accordion/accordion.tsx` | Shared | Split | 3 | Renders `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Accordion/accordion.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/Accordion/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Alert/alert.tsx` | Shared | Split | 2 | Renders `Pressable`, `Text`, `View`; uses `AccessibilityInfo`, `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Alert/alert.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Alert/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Alert/tone-icon.tsx` | Shared | Split | 2 | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/Avatar/avatar.tsx` | Shared | Split | 2 | Renders `Image`, `Text`, `View`; uses `StyleSheet`. |
| `components/Avatar/avatar.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Avatar/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Badge/badge.tsx` | Shared | Split | 2 | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/Badge/badge.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Badge/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Button/button.hooks.ts` | Shared | Native-only | 2 | Builds React Native style objects (hovered, pressed, focused, `hitSlop`); the web Button uses CSS instead. |
| `components/Button/button.tsx` | Shared | Split | 2 | Renders `Pressable`, `Text`, `ActivityIndicator`, `View`; uses `StyleSheet`. |
| `components/Button/button.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `ViewStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/Button/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Checkbox/checkbox.hooks.ts` | Shared | Native-only | 3 | Builds React Native style objects; the web Checkbox uses CSS instead. |
| `components/Checkbox/checkbox.tsx` | Shared | Split | 3 | Renders `Pressable`, `View`, `Text`; uses `StyleSheet`. |
| `components/Checkbox/checkbox.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `ViewStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/Checkbox/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Combobox/combobox.tsx` | Shared | Split | 4 | Renders `ActivityIndicator`, `FlatList`, `Pressable`, `Text`, `TextInput`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Combobox/combobox.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextInput`, `TextStyle`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoTextStyle`, `DazoViewStyle`. |
| `components/Combobox/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Container/container.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `ViewStyle`, `View`, `ScrollView` with `DazoStyleProp`, `DazoViewStyle`, `HostHandle`. |
| `components/Container/index.tsx` | Shared | Split | 2 | Renders `View`, `ScrollView`; uses `StyleSheet`. |
| `components/DatePicker/community-picker.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/DatePicker/date-picker-skeleton.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `components/DatePicker/date-picker.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Platform`, `Pressable`, `StyleSheet`, `Text`, `View`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/DatePicker/date-picker.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View`, `ViewStyle` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`, `DazoViewStyle`. |
| `components/DatePicker/date-picker.web.tsx` | Web | Split | 4 | Web half; still renders `Pressable`, `Text`, `View`: rewrite with HTML and CSS. |
| `components/DatePicker/dates.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/DatePicker/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Dialog/dialog.tsx` | Shared | Split | 4 | Renders `KeyboardAvoidingView`, `ScrollView`, `Text`, `View`; uses `AccessibilityInfo`, `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Dialog/dialog.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Dialog/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Divider/divider.tsx` | Shared | Split | 2 | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/Divider/divider.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Divider/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/FileInput/expoDocumentPicker.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/FileInput/file-input.tsx` | Shared | Split | 3 | Renders `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; touches the DOM (`document`); 1 `Platform.OS` check. |
| `components/FileInput/file-input.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `ViewStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/FileInput/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/FormField/form-field.context.ts` | Shared | Shared | 3 | One `Platform.OS` check picks web ARIA props; use `isWeb` or move the props into the variants. |
| `components/FormField/form-field.tsx` | Shared | Split | 3 | Renders `Text`, `View`; uses `StyleSheet`. |
| `components/FormField/form-field.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/FormField/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Input/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Input/input.hooks.ts` | Shared | Native-only | 3 | Builds React Native style objects; the web Input uses CSS instead. |
| `components/Input/input.tsx` | Shared | Split | 3 | Renders `TextInput`, `View`; uses `StyleSheet`. |
| `components/Input/input.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextInputProps`, `TextStyle`, `ViewStyle`, `TextInput` with `DazoStyleProp`, (review `TextInputProps`), `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/ListItem/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/ListItem/list-item.tsx` | Shared | Split | 2 | Renders `Pressable`, `Text`, `View`; uses `Linking`, `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/ListItem/list-item.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/Menu/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Menu/menu.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Menu/menu.tsx` | Shared | Split | 4 | Renders `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Menu/menu.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/OtpInput/caret.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/OtpInput/caret.web.tsx` | Web | Split | 3 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/OtpInput/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/OtpInput/otp-input.tsx` | Shared | Split | 3 | Renders `Text`, `TextInput`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/OtpInput/otp-input.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextInput`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/Overlay/backdrop.tsx` | Shared | Split | 4 | Renders `Pressable`; uses `StyleSheet`. |
| `components/Overlay/escape-stack.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Overlay/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Overlay/merge-refs.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Overlay/modal.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `BackHandler`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Overlay/modal.web.ts` | Web | Split | 4 | Web half; already free of react-native. |
| `components/Overlay/motion.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`, `Easing`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Overlay/motion.web.tsx` | Web | Split | 4 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Overlay/overlay-host.tsx` | Shared | Split | 4 | Renders `View`; uses `StyleSheet`. |
| `components/Overlay/overlay.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Overlay/portal.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native`; a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Overlay/portal.web.tsx` | Web | Split | 4 | Web half; already free of react-native. |
| `components/Overlay/presence.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/floating-content.tsx` | Shared | Split | 4 | Renders `Pressable`, `ScrollView`; uses `I18nManager`, `Platform`, `StyleSheet`; 3 `Platform.OS` checks. |
| `components/Popover/floating.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `BackHandler`, `Dimensions`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Popover/floating.web.ts` | Web | Split | 4 | Web half; already free of react-native. |
| `components/Popover/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Popover/keyboard-top.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Keyboard`, `Platform`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Popover/keyboard-top.web.ts` | Web | Split | 4 | Web half; already free of react-native. |
| `components/Popover/measure.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/popover.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/popover.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/Popover/position.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Popover/trigger.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Progress/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Progress/progress-bar.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`, `Easing`, `StyleSheet`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Progress/progress-bar.web.tsx` | Web | Split | 2 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Progress/progress.constants.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Progress/progress.tsx` | Shared | Split | 2 | Renders `View`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Progress/progress.type.ts` | Shared | Shared-types-only | 1 | Replace `View` with `HostHandle`. |
| `components/Radio/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Radio/radio.tsx` | Shared | Split | 3 | Renders `Pressable`, `Text`, `View`; uses `StyleSheet`. |
| `components/Radio/radio.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `ViewStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/SegmentedControl/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/SegmentedControl/segmented-control.tsx` | Shared | Split | 3 | Renders `Pressable`, `Text`, `View`; uses `StyleSheet`. |
| `components/SegmentedControl/segmented-control.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/Select/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Select/select.tsx` | Shared | Split | 4 | Renders `FlatList`, `Modal`, `Pressable`, `Text`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Select/select.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `ViewStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/Sheet/drag-frame.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`, `PanResponder`, `StyleSheet`, `View`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Sheet/drag-frame.web.tsx` | Web | Split | 4 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Sheet/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Sheet/sheet.tsx` | Shared | Split | 4 | Renders `KeyboardAvoidingView`, `ScrollView`, `Text`, `View`; uses `AccessibilityInfo`, `Dimensions`, `Platform`, `StyleSheet`; 3 `Platform.OS` checks. |
| `components/Sheet/sheet.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Skeleton/field-skeleton.tsx` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `ViewStyle` with `DazoStyleProp`, `DazoViewStyle`. |
| `components/Skeleton/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Skeleton/pulse.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Skeleton/pulse.web.ts` | Web | Split | 2 | Web half (no-op pulse); drop the `Animated` type import. |
| `components/Skeleton/skeleton-box.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Skeleton/skeleton-box.web.tsx` | Web | Split | 2 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Skeleton/skeleton-color.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Skeleton/skeleton.context.ts` | Shared | Shared-types-only | 1 | Type-imports `Animated` for the pulse value; type it as an opaque value so the context stays shared. |
| `components/Skeleton/skeleton.tsx` | Shared | Split | 2 | Renders `View`; uses `Platform`; 1 `Platform.OS` check. |
| `components/Skeleton/skeleton.type.ts` | Shared | Shared-types-only | 1 | Replace `View` with `HostHandle`. |
| `components/Skeleton/with-skeleton.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `components/Slider/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Slider/slider.tsx` | Shared | Split | 3 | Renders `Text`, `View`; uses `I18nManager`, `Platform`, `StyleSheet`; touches the DOM (`getComputedStyle`); 4 `Platform.OS` checks. |
| `components/Slider/slider.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/Slider/slider.utils.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Slider/use-slider-drag.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `I18nManager`, `PanResponder`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Slider/use-slider-drag.web.ts` | Web | Split | 3 | Web half; already free of react-native. |
| `components/Spinner/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Spinner/spinner.tsx` | Shared | Split | 2 | Renders `ActivityIndicator`, `View`; uses `StyleSheet`. |
| `components/Spinner/spinner.type.ts` | Shared | Shared-types-only | 1 | Replace `View` with `HostHandle`. |
| `components/Switch/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Switch/switch-thumb.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`, `Easing`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Switch/switch-thumb.web.tsx` | Web | Split | 3 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `components/Switch/switch.tsx` | Shared | Split | 3 | Renders `Pressable`, `Text`, `View`; uses `StyleSheet`. |
| `components/Switch/switch.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Table/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Table/table.tsx` | Shared | Split | 2 | Renders `ScrollView`, `Text`, `View`; uses `StyleSheet`. |
| `components/Table/table.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `ViewStyle`, `View` with `DazoStyleProp`, `DazoTextStyle`, `DazoViewStyle`, `HostHandle`. |
| `components/Tabs/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Tabs/tabs.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Tabs/tabs.tsx` | Shared | Split | 3 | Renders `Pressable`, `ScrollView`, `Text`, `View`; uses `Platform`, `StyleSheet`; 2 `Platform.OS` checks. |
| `components/Tabs/tabs.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `components/Text/index.tsx` | Shared | Split | 2 | Renders `RNText`; uses `StyleSheet`. |
| `components/Text/text.hooks.ts` | Shared | Native-only | 2 | Builds React Native text styles; the web Text uses CSS classes instead. |
| `components/Text/text.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `TextStyle`, `Text` with `DazoStyleProp`, `DazoTextStyle`, `HostHandle`. |
| `components/Textarea/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Textarea/textarea.tsx` | Shared | Split | 3 | Renders `Text`, `TextInput`, `View`; uses `StyleSheet`. |
| `components/Textarea/textarea.type.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Toast/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Toast/swipe.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`, `PanResponder`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Toast/swipe.web.tsx` | Web | Split | 4 | Web half; already free of react-native. |
| `components/Toast/toast.context.ts` | Shared | Shared | — | No react-native and no DOM. |
| `components/Toast/toast.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `ViewStyle` with `DazoStyleProp`, `DazoViewStyle`. |
| `components/Toast/toaster.tsx` | Shared | Split | 4 | Renders `Pressable`, `Text`, `View`; uses `AccessibilityInfo`, `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Tooltip/index.tsx` | Shared | Shared | — | Re-exports only. |
| `components/Tooltip/tooltip-trigger.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native`; a base next to a `.web` file is no longer allowed (Phase 1). |
| `components/Tooltip/tooltip-trigger.web.ts` | Web | Split | 4 | Web half; already free of react-native. |
| `components/Tooltip/tooltip.tsx` | Shared | Split | 4 | Renders `Text`; uses `Platform`, `StyleSheet`; 1 `Platform.OS` check. |
| `components/Tooltip/tooltip.type.ts` | Shared | Shared-types-only | 1 | Replace `StyleProp`, `View`, `ViewStyle` with `DazoStyleProp`, `HostHandle`, `DazoViewStyle`. |
| `hooks/common.hooks.ts` | Shared | Split | 1 | Style props → RN styles with `StyleSheet`; move the `RULES` table to a shared file, web turns props into CSS-variable inline styles (Phase 1). |
| `hooks/controllable.ts` | Shared | Shared | — | No react-native and no DOM. |
| `hooks/field.hooks.ts` | Shared | Shared-types-only | 1 | Replace `Insets`, `TextStyle`, `ViewStyle` with a shared insets type, `DazoTextStyle`, `DazoViewStyle`. |
| `hooks/focusVisible.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native`; a base next to a `.web` file is no longer allowed (Phase 1). |
| `hooks/focusVisible.web.ts` | Web | Split | 1 | Web half; already free of react-native. |
| `hooks/keyboard.ts` | Shared | Shared | 1 | `spaceKeyActivates` only matters for react-native-web; use `isWeb`, or drop it on web where real `<button>`s handle Space. |
| `hooks/motion.ts` | Shared | Split | 1 | `useReducedMotion` uses `AccessibilityInfo`; web reads `matchMedia('(prefers-reduced-motion: reduce)')` (Phase 1). |
| `hooks/roving-focus.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native`; a base next to a `.web` file is no longer allowed (Phase 1). |
| `hooks/roving-focus.web.ts` | Web | Split | 1 | Web half; reads `I18nManager.isRTL`, use the nearest `dir` attribute instead. |
| `index.ts` | Shared | Shared | 5 | Public entry: re-exports only. |
| `navigation/index.ts` | Shared | Shared | 5 | `Platform.select` picks font weights for React Navigation; use `isWeb` (Phase 5 check). |
| `primitives/collapse.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`, `Easing`, `StyleSheet`, `View`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `primitives/collapse.web.tsx` | Web | Split | 3 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `primitives/indicator.tsx` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native` (imports `Animated`, `Easing`, `I18nManager`, `StyleSheet`); a base next to a `.web` file is no longer allowed (Phase 1). |
| `primitives/indicator.web.tsx` | Web | Split | 3 | Web half; still renders `View`: rewrite with HTML and CSS. |
| `providers/index.ts` | Shared | Shared | — | Re-exports only. |
| `providers/Theme/mergeTheme.ts` | Shared | Shared | — | No react-native and no DOM. |
| `providers/Theme/Theme.context.tsx` | Shared | Shared | — | No react-native and no DOM. |
| `providers/Theme/Theme.provider.tsx` | Shared | Split | 1 | `useColorScheme`; web renders the theme as CSS variables in `<style precedence>` and reads `matchMedia` (Phase 1). |
| `server/index.tsx` | Shared | Shared | 5 | Reads react-native-web's collected CSS through `StyleSheet`; becomes a `@deprecated` no-op (Phase 5). |
| `server/next.tsx` | Shared | Shared | 5 | Calls `getStyleSheet()`; becomes a `@deprecated` no-op (Phase 5). |
| `styles/color.ts` | Shared | Shared | — | No react-native and no DOM. |
| `styles/commonStyling.type.ts` | Shared | Shared-types-only | 1 | `CommonProps` uses `StyleProp<ViewStyle>`; use the Dazo style types. The `RULES` table lives next to it. |
| `styles/index.ts` | Shared | Shared | — | Re-exports only. |
| `styles/interaction.ts` | Shared | Shared-types-only | 1 | Replace `ViewStyle` with `DazoViewStyle`. |
| `styles/shadow.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native`; a base next to a `.web` file is no longer allowed (Phase 1). |
| `styles/shadow.web.ts` | Web | Split | 1 | Web half; replace the `ViewStyle` type with the Dazo types. |
| `styles/systemFont.ts` | Base of a pair (acts as native) | Rename-base-to-native | 1 | `git mv` to `.native`; a base next to a `.web` file is no longer allowed (Phase 1). |
| `styles/systemFont.web.ts` | Web | Split | 1 | Web half; already free of react-native. |
| `styles/theme.ts` | Shared | Shared-types-only | 1 | The `shadow` and text tokens are typed `ViewStyle`/`TextStyle`; use `DazoViewStyle`/`DazoTextStyle`. |
| `styles/tokens.ts` | Shared | Shared | — | No react-native and no DOM. |
