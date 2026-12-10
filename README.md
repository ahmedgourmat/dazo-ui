# Dazo UI

**Minimal by design. Consistent everywhere.**

[![npm version](https://img.shields.io/npm/v/dazo-ui.svg)](https://www.npmjs.com/package/dazo-ui)
[![license: MIT](https://img.shields.io/npm/l/dazo-ui.svg)](https://github.com/ahmedgourmat/dazo-ui/blob/main/LICENSE)
[![CI](https://github.com/ahmedgourmat/dazo-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmedgourmat/dazo-ui/actions/workflows/ci.yml)

A small, theme-aware component library for **React Native and the web**. One API covers iOS, Android and browsers, with light and dark themes, design tokens and accessibility built in.

![Dazo UI components in the light and dark themes](https://raw.githubusercontent.com/ahmedgourmat/dazo-ui/main/.github/assets/preview.png)

- **One API on every platform.** The same components and props on iOS, Android and the web (through react-native-web).
- **A real design system.** Semantic color roles, a type scale, a 4px spacing scale, and sizes, radius, elevation and motion tokens.
- **Light, dark and system themes** from the start, with optional accent colors and overrides for any token.
- **Loading states built in.** Wrap a screen in `<Skeleton loading>` and every component draws a placeholder in its exact shape.
- **Accessible by default.** Roles and states for screen readers, a keyboard focus ring on web, 44-point touch targets on iOS and Android, and WCAG AA contrast checked in tests.
- **Small.** About 12.5 kB minified and brotlied for the whole library, and 2.5–4 kB for a single component. Each component can be imported on its own, and there are no runtime dependencies.
- **Typed.** Written in TypeScript, with types for every prop and token.

## Contents

- [Requirements](#requirements)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Components](#components)
- [Overlays: Dialog and Sheet](#overlays-dialog-and-sheet)
- [Popover, Menu and Tooltip](#popover-menu-and-tooltip)
- [In-screen navigation: Tabs, SegmentedControl, Accordion, ListItem](#in-screen-navigation-tabs-segmentedcontrol-accordion-listitem)
- [Advanced inputs: Slider, OtpInput, Combobox, DatePicker](#advanced-inputs-slider-otpinput-combobox-datepicker)
- [Expo Router and React Navigation](#expo-router-and-react-navigation)
- [Toasts](#toasts)
- [Theming](#theming)
- [Design system](#design-system)
- [Accessibility](#accessibility)
- [Refs](#refs)
- [TypeScript](#typescript)
- [Upgrading from 1.x](#upgrading-from-1x)
- [Contributing](#contributing)
- [License](#license)

## Requirements

| Package | Version | Needed for |
|---|---|---|
| react | 19 or later | All platforms |
| react-native | 0.81.5 or later (Expo SDK 54+) | All platforms. Web apps alias it to react-native-web, but its type definitions are still used |
| react-native-web | 0.19 or later | Web only |

## Installation

### Expo / React Native

```bash
npx expo install dazo-ui
```

If your Expo app also runs on the web:

```bash
npx expo install react-dom react-native-web @expo/metro-runtime
```

FileInput needs a file picker on iOS and Android. dazo-ui doesn't install one, but it ships an adapter for `expo-document-picker`:

```bash
npx expo install expo-document-picker
```

```tsx
import * as DocumentPicker from 'expo-document-picker'
import { expoDocumentPicker, FileInput } from 'dazo-ui'

<FileInput multiple accept="image/*,application/pdf" customPicker={expoDocumentPicker(DocumentPicker)} />
```

Any other picker works too: `customPicker` receives `{ accept, multiple }` and resolves with the picked files, or `null` when cancelled.

### Web (Vite)

```bash
npm install dazo-ui react-native-web
```

Alias `react-native` to `react-native-web` and let the bundler prefer `.web` files:

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { 'react-native': 'react-native-web' },
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.jsx', '.js'],
  },
})
```

### Web (Next.js)

```bash
npm install dazo-ui react-native-web
```

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['dazo-ui'],
  webpack: (config) => {
    config.resolve.alias = { ...(config.resolve.alias || {}), 'react-native$': 'react-native-web' }
    config.resolve.extensions = ['.web.js', '.web.jsx', '.web.ts', '.web.tsx', ...config.resolve.extensions]
    return config
  },
  turbopack: {
    resolveAlias: { 'react-native': 'react-native-web' },
    resolveExtensions: ['.web.js', '.web.jsx', '.web.ts', '.web.tsx', '.mjs', '.ts', '.tsx', '.js', '.jsx', '.json'],
  },
}

export default nextConfig
```

Then add `<DazoStyles />` to the root layout. Without it, server-rendered pages arrive without their styles and look broken until JavaScript loads:

```tsx
// app/layout.tsx
import { DazoStyles } from 'dazo-ui/next'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DazoStyles />
        {children}
      </body>
    </html>
  )
}
```

### Server rendering without the App Router

react-native-web creates its CSS while the page renders, so on the server it has to be collected and sent with the HTML. `dazo-ui/server` does that for any server renderer. Render the page first, then add `getStyleElement()` to the `<head>`. It takes an optional `nonce` for a Content-Security-Policy; so does `<DazoStyles />`.

```tsx
// Next.js Pages Router: pages/_document.tsx
import Document, { type DocumentContext } from 'next/document'
import { getStyleElement } from 'dazo-ui/server'

export default class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext) {
    const initialProps = await Document.getInitialProps(ctx)
    return { ...initialProps, styles: <>{initialProps.styles}{getStyleElement()}</> }
  }
}
```

```tsx
// Any other server: render, then read the CSS
const html = renderToString(<App />)
const css = getStyleElement() // or getStyleSheet() for { id, textContent }
```

## Quick start

Wrap your app once in `ThemeProvider`, then use the components:

```tsx
import { Button, Container, Text, ThemeProvider } from 'dazo-ui'

export default function App() {
  return (
    <ThemeProvider colorScheme="system">
      <Container padding="lg" gap="sm" borderWidth="thin" borderColor="border" borderRadius="lg">
        <Text variant="title">Welcome</Text>
        <Text color="foregroundMuted">Build once and ship on native and web.</Text>
        <Button label="Get started" onPress={() => {}} />
      </Container>
    </ThemeProvider>
  )
}
```

## Components

Every component also accepts the [style props](#style-props) (`padding`, `margin`, `width`, `backgroundColor`, `borderRadius`, `shadow`, …) and a [`ref`](#refs).

### Button

```tsx
<Button label="Save" onPress={save} />
<Button label="Invite" variant="secondary" />
<Button label="Cancel" variant="outline" />
<Button label="Skip" variant="ghost" />
<Button label="Saving" loading />
<Button label="Continue" size="lg" fullWidth rightIcon={<ArrowRight size={16} />} />
```

- `variant`: `solid` (default) · `secondary` · `outline` · `ghost`
- `size`: `sm` 32 · `md` 40 (default) · `lg` 48 · `xl` 56
- Also: `disabled`, `loading`, `fullWidth`, `leftIcon`, `rightIcon`, `labelStyle`

### Input

```tsx
const [email, setEmail] = useState('')

<Input value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" />
<Input placeholder="Password" secureTextEntry invalid={tooShort} />
```

- `variant`: `outline` (default) · `solid` · `ghost`
- `size`: `sm` · `md` (default) · `lg` · `xl`
- `invalid` draws a danger edge and sets `aria-invalid`.
- Also: `leftIcon`, `rightIcon`, `inputStyle`. Every React Native `TextInput` prop works too.

### Select

```tsx
<Select
  label="Plan"
  value={plan}
  onChange={setPlan}
  options={[
    { label: 'Starter', value: 'starter' },
    { label: 'Pro', value: 'pro' },
    { label: 'Legacy', value: 'legacy', disabled: true },
  ]}
/>
```

Opens a list of options. Also takes `placeholder`, `size`, `disabled`, `leftIcon` and `rightIcon` (which replaces the chevron).

- **Inside an [`OverlayHost`](#overlays-dialog-and-sheet)** the list opens in a panel under the field, as wide as it, and flips above it near the bottom of the screen. **Without one** it opens in a centered modal, as in 2.2.
- **Keyboard (web):** ArrowDown or ArrowUp opens it; focus starts on the selected option. Arrows move between options (skipping disabled ones), Home and End go to the first and last, typing letters jumps to the option that starts with them, and Enter or Space picks. Escape closes it and focus returns to the field.

- Controlled with `value` and `onChange`, or uncontrolled with `defaultValue` (`<Select defaultValue="pro" … />`).
- Pass `value={null}` to clear a controlled Select back to its placeholder. `undefined` means uncontrolled.

### Checkbox and RadioGroup

```tsx
<Checkbox label="Send me product updates" checked={updates} onChange={setUpdates} />
<Checkbox label="Remember me" defaultChecked />

<RadioGroup
  accessibilityLabel="Billing"
  direction="row"
  value={billing}
  onChange={setBilling}
  options={[
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' },
  ]}
/>
```

- Controlled with `checked` / `value` and `onChange`, or uncontrolled with `defaultChecked` / `defaultValue`: then they keep their own state, and `onChange` still reports every change.
- Pass `value={null}` to clear a controlled RadioGroup.

### FileInput

```tsx
<FileInput label="Attachment" accept="image/*,.pdf" multiple onFilesSelected={(files) => upload(files)} />
```

On the web it opens the browser's file picker, and each file comes with its `File` object. On iOS and Android, pass a `customPicker` (see [Installation](#expo--react-native)). Pass `value` to control the text shown in the field.

### Table

```tsx
<Table
  columns={[
    { key: 'name', title: 'Member' },
    { key: 'role', title: 'Role', width: 120 },
    { key: 'seats', title: 'Seats', align: 'right', render: (value) => <Text>{String(value)}</Text> },
  ]}
  data={members}
  keyExtractor={(row) => row.id}
/>
```

Also takes `striped`, `stripedColumn`, `horizontalScroll` (on by default) and `emptyText`.

### Text

```tsx
<Text variant="title">Settings</Text>
<Text size="sm" color="foregroundMuted">Last saved 2 minutes ago</Text>
<Text lines={2}>A long description that stops after two lines…</Text>
```

- `variant`: `default` · `title` · `subtitle` · `caption`
- `size`: any step of the [type scale](#typography), which also sets its line height
- `color`: a theme color name or any color
- `lines` limits the number of lines; `letters` cuts the text after that many characters.

### FormField

Wraps one control with a label, helper text and error message, and wires them for screen readers. The control is named by the label and described by the helper text or error, and it's marked invalid, required or disabled:

```tsx
<FormField label="Email" helperText="We'll never share it." error={errors.email} required>
  <Input value={email} onChangeText={setEmail} keyboardType="email-address" />
</FormField>
```

- **The error** replaces the helper text, turns the control's edge red, and is announced when it appears.
- **`required`** shows a star and tells screen readers.
- **`disabled`** disables the control inside.
- **Every dazo-ui control** reads the field: Input, Textarea, Select, FileInput, Checkbox, Switch and RadioGroup. Checkbox and Switch keep their own label, and the field describes them.
- **Your own controls** can use `useFormField()` to get the field's label, description ids and state.

With react-hook-form:

```tsx
<Controller
  control={control}
  name="email"
  rules={{ required: 'Enter your email' }}
  render={({ field, fieldState }) => (
    <FormField label="Email" error={fieldState.error?.message} required>
      <Input value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} ref={field.ref} />
    </FormField>
  )}
/>
```

### Textarea

```tsx
<Textarea value={bio} onChangeText={setBio} placeholder="Tell us about yourself" rows={3} maxRows={8} maxLength={280} showCount />
```

A multiline Input with the same `variant`, `size` and `invalid` props. It shows `rows` lines, grows with its text up to `maxRows`, then scrolls. `showCount` shows "120 / 280" under the text, linked to the field for screen readers. Without `value` it keeps its own text (`defaultValue`).

### Switch

```tsx
<Switch label="Push notifications" checked={enabled} onChange={setEnabled} />
<Switch label="Dark mode" defaultChecked size="sm" labelPosition="end" />
```

- Controlled with `checked` and `onChange`, or uncontrolled with `defaultChecked`.
- `labelPosition`: `start` (label first, switch at the far end, as in a settings row; the default) · `end`
- `size`: `sm` · `md`
- Use `accessibilityLabel` when there is no visible label.

### Badge

```tsx
<Badge>New</Badge>
<Badge tone="success">Paid</Badge>
<Badge tone="warning" variant="subtle">Pending</Badge>
```

- `tone`: `neutral` · `danger` · `success` · `warning` · `info`
- `variant`: `solid` (filled with the tone) · `subtle` · `outline` (both neutral, with a dot in the tone's color)
- `size`: `sm` · `md`; `icon` replaces the dot.

### Avatar

```tsx
<Avatar name="Ada Lovelace" src={user.photoUrl} />
<Avatar name="Alan Turing" size="lg" shape="rounded" />
```

Shows the image, or the person's initials ("Ada Lovelace" → AL) when there is no image or it fails to load. `size`: `xs` 24 · `sm` 32 · `md` 40 · `lg` 48 · `xl` 64. `shape`: `circle` · `rounded`. The `name` is what screen readers read; without one the avatar is decorative.

### Skeleton

Wrap a screen in `Skeleton` while its data loads. Every dazo-ui component inside draws a placeholder in its own size and shape, and screen readers hear one "Loading":

```tsx
<Skeleton loading={isLoading}>
  <Avatar name={user?.name ?? 'Ada Lovelace'} />
  <Text variant="title">{user?.name ?? 'Placeholder name'}</Text>
  <Badge tone="success">Active</Badge>
  <Switch label="Notifications" />
  <Button label="Save" />
</Skeleton>
```

- **Exact shapes:** a Switch becomes a pill the size of its track, an Avatar a circle, Text a block as big as the text, and fields boxes at their height. When `loading` turns false, the content appears in the same place with no layout jump.
- **Text placeholders** take their width from the text you pass, so give Text some placeholder text while the real text loads.
- **Your own components** can draw a placeholder too, with `useSkeleton()`, which is true while loading.
- **Without children,** `Skeleton` is a single block, for content that isn't a dazo-ui component: `<Skeleton width={120} height={16} />`, `<Skeleton circle size={40} />` or `<Skeleton lines={3} />`.
- **Motion:** placeholders pulse gently, and stay still when the user asks for less motion.

### Progress and Spinner

```tsx
<Progress value={3} max={5} label="Step 3 of 5" />
<Progress label="Syncing" />   {/* no value: unknown progress */}
<Spinner label="Loading messages" />
```

- Progress takes `tone` and `size` (`sm` 4 · `md` 8). Without a `value`, the bar sweeps back and forth; it stands still when the user asks for less motion.
- Spinner takes `size` (`sm` · `md` · `lg`) and `color` (a theme color name or any color).
- Both are announced as progress indicators with their `label`.

### Alert

```tsx
<Alert
  tone="warning"
  title="Your trial ends in 3 days"
  description="Add a payment method to keep your projects."
  action={<Button label="Add card" size="sm" variant="outline" />}
  onDismiss={hide}
/>
```

A message that stays on the page.
- **Look:** a calm neutral surface, with the tone shown by an icon and an accent bar. The text stays in the foreground colors, so every tone is readable in light and dark.
- **`tone`:** `neutral` · `info` · `success` · `warning` · `danger`. Each tone has its own icon, so the meaning isn't color alone.
- **Screen readers:** danger alerts are announced as soon as they appear; the others politely.
- **`icon`** replaces the tone's icon; pass `null` for none.

### Divider

```tsx
<Divider />
<Divider label="or" />
<Divider orientation="vertical" />   {/* inside a row */}
```

A 1px line in the `border` color, announced as a separator. Use `decorative` to hide it from screen readers.

### Container

A `View` that takes the style props. Add `scrollable` to make it a `ScrollView`.

```tsx
<Container flexDirection="row" gap="sm" padding="md" backgroundColor="surfaceMuted" borderRadius="md">
  …
</Container>
```

### Style props

Every component accepts these and resolves theme tokens:

- **Spacing:** `padding`, `margin`, `gap` and their sides take `xs` 4 · `sm` 8 · `md` 16 · `lg` 24 · `xl` 32 · `xxl` 48, or a number.
- **Colors:** `backgroundColor`, `borderColor`, … take a [color role](#colors) (`"surfaceMuted"`) or any color.
- **Borders:** `borderRadius` takes `none` · `xs` · `sm` · `md` · `lg` · `xl` · `2xl` · `3xl` · `full`. `borderWidth` takes `thin` · `medium`.
- **Elevation:** `shadow` takes `sm` · `md` · `lg` · `xl`.
- **Layout and size:** flex, position and size props, `opacity` and `transform` are passed through.

## Overlays: Dialog and Sheet

Dialogs and sheets render in an **`OverlayHost`** that **you** place, usually around the screen or page that shows them. It is not part of `ThemeProvider`: put it only where you need overlays.

```tsx
export function AccountScreen() {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <OverlayHost>
      …the screen…
      <Button label="Delete account" onPress={() => setConfirmOpen(true)} />

      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        alert
        title="Delete account?"
        description="All your projects will be deleted. This can't be undone."
        actions={
          <>
            <Button label="Cancel" variant="outline" onPress={() => setConfirmOpen(false)} />
            <Button label="Delete account" onPress={deleteAccount} />
          </>
        }
      />
    </OverlayHost>
  )
}
```

- **An overlay needs an OverlayHost.** Without one, Dialog and Sheet throw an error that says how to add it. There is no hidden fallback.
- **Where overlays render:** in a layer above the host's content, covering the host's area. The nearest host wins, so a host around a side panel keeps its overlays in that panel.
- **On the web, give the host the screen's height.** Make it as tall as the window, with the page scrolling inside it (as Expo web and React Native screens do), e.g. `<OverlayHost style={{ height: '100vh' }}>`. A host as tall as a long document would center dialogs in the document rather than on the screen. The same goes for a page-wide `Toaster`.
- **Stacking:** overlays stack in the order they open. Escape (web) and Back (Android) close only the top one.
- **While a dialog or sheet is open:**
  - the content behind it is hidden from screen readers;
  - focus stays inside it on the web and returns to the opener when it closes;
  - the page behind doesn't scroll.
- **Context:** on the web every context (router, data clients…) reaches overlay content. On iOS and Android it renders at the host: the theme is passed along, and your other providers reach it when the `OverlayHost` is inside them, which is the case when it wraps a screen.

### Dialog

- **`open` / `onOpenChange`:** controlled; `onOpenChange(false)` is called on Escape, Back or a press on the backdrop.
- **Content:** `title` (also the dialog's name for screen readers), `description`, children for the body (it scrolls when long), and `actions` for the buttons.
- **`size`:** `sm` 400 · `md` 560 · `lg` 720.
- **`alert`:** for confirmations that need an answer (`role="alertdialog"`); pressing the backdrop doesn't close it.

### Sheet

```tsx
<Sheet open={open} onOpenChange={setOpen} side="bottom" snapPoints={[0.5, 0.9]} title="Filters">
  …
</Sheet>
```

- **`side`:** `bottom` (default) · `top` · `left` · `right`. Use the side that fits your screen; it never switches on its own.
- **`snapPoints`** (bottom and top sheets): heights as fractions of the host. It opens at the first one, and on iOS and Android dragging the handle moves between them or closes the sheet. Without snap points it fits its content, up to 90% of the host.
- **`size`:** the width of left and right sheets (default 320).
- **`dismissible={false}`:** the backdrop and dragging don't close it; Escape and Back still do.
- **Everything else** works as in Dialog: modal, labelled by `title` (or `accessibilityLabel`), focus kept inside.

**`<Portal>`** is exported too, to draw your own content in the nearest OverlayHost.

## Popover, Menu and Tooltip

Anchored overlays: they open next to the element that triggers them, inside the nearest [`OverlayHost`](#overlays-dialog-and-sheet) (they throw without one). They flip to the other side when there's no room, shift to stay inside the host, and follow their trigger when the page scrolls or the window resizes. None of them is modal: the rest of the screen stays usable.

```tsx
<OverlayHost>
  <Popover trigger={<Button label="Share" />} accessibilityLabel="Share options">
    <Text>Anyone with the link can view.</Text>
    <Button label="Copy link" size="sm" />
  </Popover>

  <Menu trigger={<Button label="More" />} accessibilityLabel="Project actions">
    <Menu.Item label="Rename" shortcut="F2" onSelect={rename} />
    <Menu.Item label="Archive" disabled />
    <Menu.Separator />
    <Menu.Item label="Delete" tone="danger" onSelect={remove} />
  </Menu>

  <Tooltip content="Undo the last change">
    <Button label="Undo" variant="ghost" />
  </Tooltip>
</OverlayHost>
```

- **The trigger** is any element that passes `ref`, `onPress` and aria-* props to its pressable, as every dazo-ui control does. Its own `onPress` still runs.
- **`placement`:** `bottom-start` (the default for Popover and Menu), `bottom`, `bottom-end`, `top…`, `start…`, `end…`. `start` and `end` follow the reading direction, so they swap in right-to-left layouts.
- **Closing:** Escape (web), Back (Android), or a press outside. On the web that press still reaches what you clicked; on iOS and Android it only closes the overlay. Only the top overlay reacts, so a Menu inside a Dialog closes first.
- **Focus (web):** it moves into the overlay when it opens and back to the trigger when it closes.

### Popover

A panel for any content. Controlled with `open` / `onOpenChange` or uncontrolled with `defaultOpen`. `matchTriggerWidth` makes it as wide as its trigger, and `maxHeight` makes long content scroll. Name it with `accessibilityLabel`.

### Menu

A list of actions (`role="menu"`).

- **`Menu.Item`:** `label`, `onSelect`, `icon`, `shortcut` (a hint shown at the end; it doesn't add the shortcut), `tone="danger"`, `disabled`, and `closeOnSelect={false}` to keep the menu open.
- **`Menu.Separator`:** a line between groups.
- **Keyboard (web):** focus starts on the first item. Arrows, Home, End and typing move between items, skipping disabled ones; Enter or Space chooses; Tab leaves and closes the menu.

### Tooltip

A short text that describes a control, usually an icon button. It is never interactive: put actions in a Popover.

- **Web:** it shows when the pointer rests on the trigger for `delay` ms (default 500), or at once when the keyboard focuses it. After one tooltip hides, the next one shows without the delay. It stays while you move the pointer onto it, and Escape hides it (WCAG 1.4.13). Touch shows nothing: a tap presses the button.
- **iOS and Android:** a long press shows it for a moment. Screen readers read its text as the trigger's hint.
- **Screen readers on the web** hear it as the trigger's description (`aria-describedby`); the trigger keeps its own name.
- **`disabled`** turns it off; `open` / `onOpenChange` control it.

## In-screen navigation: Tabs, SegmentedControl, Accordion, ListItem

### Tabs

```tsx
<Tabs defaultValue="overview">
  <Tabs.List accessibilityLabel="Project">
    <Tabs.Tab value="overview" label="Overview" />
    <Tabs.Tab value="issues" label="Issues" badge={12} />
    <Tabs.Tab value="security" label="Security" disabled />
  </Tabs.List>
  <Tabs.Panel value="overview">…</Tabs.Panel>
  <Tabs.Panel value="issues">…</Tabs.Panel>
</Tabs>
```

Views of the same screen. It is not the app's tab bar, which belongs to your navigator.

- **Selection:** controlled with `value` / `onChange`, or uncontrolled with `defaultValue`. Without one, the first enabled tab is selected. A value without an enabled tab falls back to it too.
- **Panels** mount the first time their tab is selected and then stay mounted while hidden, keeping their state and scroll position. `unmountOnHide` unmounts a panel whenever another tab is selected.
- **The tab row** scrolls sideways when the tabs don't fit, keeping the selected one in view. `fullWidth` shares the width equally instead. An indicator slides under the selected tab.
- **Keyboard (web):** only the selected tab is in the Tab order. Arrows move between tabs (skipping disabled ones) and select them; with `activation="manual"` they only move focus, and Enter or Space selects, for panels that are slow to show.
- **`badge`:** a string or number becomes a small Badge after the label.

### SegmentedControl

```tsx
<SegmentedControl
  accessibilityLabel="Period"
  value={period}
  onChange={setPeriod}
  options={[{ label: 'Day', value: 'day' }, { label: 'Week', value: 'week' }, { label: 'Month', value: 'month' }]}
/>
```

Two to five mutually exclusive options, with a thumb that slides to the selected one (a radio group for screen readers). Takes `size` (`sm` · `md` · `lg`), `fullWidth` (equal segments), `disabled`, and options with `icon` or `disabled`. On the web, arrows move and select, and only the selected segment is in the Tab order.

### Accordion

```tsx
<Accordion defaultValue="shipping" collapsible>
  <Accordion.Item value="shipping" title="Shipping" description="Times and costs">…</Accordion.Item>
  <Accordion.Item value="returns" title="Returns">…</Accordion.Item>
</Accordion>
```

- **`type`:** `single` (default) keeps one item open; `collapsible` lets it close, leaving all closed. `type="multiple"` lets any number open (`value` / `defaultValue` are then arrays).
- **Headers** are buttons inside headings (`headingLevel`, default 3) with `aria-expanded`; the content is a region labelled by its header.
- **The height animates**, with CSS on the web and Animated on iOS and Android, and follows content that grows while open. It doesn't animate when the user asks for reduced motion.
- **Closed content** stays mounted (it keeps its state) but is hidden from screen readers and from Tab.

### ListItem and ListGroup

```tsx
<ListGroup title="Account" footer="Changes apply to every device.">
  <ListItem title="Profile" description="Name, photo" leading={<Avatar name="Ada" />} trailing="chevron" onPress={openProfile} />
  <ListItem title="Notifications" trailing={<Switch accessibilityLabel="Notifications" />} />
  <ListItem title="Documentation" href="https://…" trailing="chevron" />
</ListGroup>
```

- **Content:** `title`, `description` (two lines at most), `leading` (an Avatar, an icon) and `trailing` (`'chevron'`, a value, a Badge, a Switch…). The chevron follows the reading direction.
- **Pressable** with `onPress`; **a link** with `href`. On the web it is a real `<a>` (`hrefAttrs` sets `target` and `rel`). On iOS and Android a full URL opens with `Linking`, unless `onPress` handles it.
- **With Expo Router:** `<Link href="/settings" asChild><ListItem title="Settings" /></Link>`. Link passes `onPress` and `href`, and handles the navigation.
- **With a control in `trailing`** (a Switch), don't make the row pressable: the control stays its own button for screen readers.
- **`selected`** marks the current item; **`disabled`**; skeleton mode inside `<Skeleton loading>`.
- **`ListGroup`** draws its items in a rounded panel with lines between them, with an optional `title` (which also names the group) and `footer`.

## Advanced inputs: Slider, OtpInput, Combobox, DatePicker

None of them uses `Animated` or `FlatList` on the web, except Combobox's list, which is a `FlatList` so thousands of options stay fast.

### Slider

```tsx
<Slider label="Volume" value={volume} onChange={setVolume} showValueLabel formatValue={(v) => `${v}%`} />
<Slider range label="Price" defaultValue={[20, 80]} step={5} onSlidingComplete={([min, max]) => search(min, max)} />
```

- **Values:** `min`, `max` and `step` (fractions such as 0.1 add up exactly). Values are `min` plus whole steps, so with 0–10 by 3 the highest is 9.
- **`onChange`** fires while dragging, once per step. **`onSlidingComplete`** fires once on release and after each key press: save or fetch there.
- **`range`:** two thumbs, with `[low, high]` values. The thumbs can meet but not cross; a press moves the nearest one. `thumbLabels` names them for screen readers (default "Minimum" and "Maximum").
- **Dragging** uses pointer events on the web and PanResponder on iOS and Android. A swipe across the track still scrolls the page or the ScrollView. A press on the track moves the thumb there.
- **Keyboard (web):** arrows (a step), Page Up / Page Down (a tenth), Home and End. Each thumb is a `slider` with `aria-valuetext` from `formatValue`. **iOS and Android:** screen reader users swipe up or down on a thumb.
- **Also:** `orientation="vertical"` (give it a height), `size` (`sm` to `xl`), `disabled`, right-to-left, FormField and skeleton mode.

### OtpInput

```tsx
<OtpInput length={6} value={code} onChange={setCode} onComplete={verify} />
```

One real text field behind the cells. Typing, Backspace, pasting a whole code ("Your code is 482 913" gives 482913), the iOS suggestion from a text message, Android's SMS autofill and the browser's one-time-code autofill all work. Screen readers hear one field. `onComplete` fires once each time the code is complete. Takes `type="text"` (letters and digits, in capitals), `secure` (dots, for a PIN), `invalid`, `disabled` and `size`. The caret blinks, except with reduced motion.

### Combobox

```tsx
<Combobox label="Country" options={countries} value={country} onChange={setCountry} />

// Server search: filter={false}, and options from your (debounced) request.
<Combobox label="User" options={results} filter={false} onInputChange={search} loading={isLoading} />
```

- **A text field with a list** that narrows as you type. The default filter ignores case and accents ("e" finds "É") and puts labels that start with the text first. Pass a function to `filter`, or `filter={false}` when your server filters.
- **The list is virtualized** (`FlatList`), so thousands of options stay fast.
- **Keyboard (web):** focus stays in the field. ArrowDown opens the list and arrows move the highlight (`aria-activedescendant`), skipping disabled options. Enter picks. Escape closes the list, then clears the field. Enter does nothing while an input method (Japanese, Chinese) is composing.
- **iOS and Android:** options are buttons screen readers swipe to. The Return key takes the highlighted option. The list stays above the on-screen keyboard. "Show options" opens the whole list.
- **Leaving the field:** text that exactly matches an option's label picks that option. Empty text clears the value. Other text goes back to the chosen label, unless `allowCustomValue` keeps it as the value.
- **Also:** `loading` (a spinner, and `loadingText` while there are no options), `emptyText`, `maxHeight`, a clear button, FormField and skeleton mode. Like Popover, it needs an OverlayHost and throws without one.

### DatePicker

```tsx
import DateTimePicker from '@react-native-community/datetimepicker'
import { communityDateTimePicker, DatePicker } from 'dazo-ui'

<DatePicker
  label="Check-in"
  value={date}
  onChange={setDate}
  minimumDate={new Date()}
  picker={communityDateTimePicker(DateTimePicker)}
/>
```

- **`mode`:** `date` (default), `time` or `datetime`. `onChange` gets a **local** `Date`. A date alone is at local midnight, never `new Date('2026-12-05')`, which is UTC and still December 4th in New York. `null` means cleared (`clearable`).
- **Web:** the browser's own date or time input in the field's box. It can be typed into, is keyboard accessible, follows the user's language, and opens the browser's calendar when clicked. `picker` isn't needed. A typed date outside `minimumDate` / `maximumDate` moves to the limit when the field is left.
- **iOS and Android:** pass `picker`. dazo-ui doesn't depend on the package; install `@react-native-community/datetimepicker`. Android opens its system dialogs: the date, then the time for `datetime`. iOS shows the inline calendar (wheels for a time) in a Dialog with Cancel and Done, so it needs an OverlayHost. The field shows the date with `Intl` (`locale`, `formatOptions`). Without `picker`, pressing the field logs a warning that says what to install.
- **Limits:** for `mode="date"`, `minimumDate` counts by the day, so `new Date()` allows today.

## Expo Router and React Navigation

`dazo-ui/navigation` themes your navigator with dazo-ui: headers, the tab bar and screen backgrounds use its colors and fonts, and switch to dark mode with it. It doesn't depend on React Navigation: the theme is a plain object with React Navigation 7's shape.

```tsx
import { OverlayHost, ThemeProvider } from 'dazo-ui'
import { useNavigationTheme } from 'dazo-ui/navigation'
import { Stack } from 'expo-router'
import { ThemeProvider as NavigationThemeProvider } from 'expo-router/react-navigation'

function RootNavigator() {
  return (
    <NavigationThemeProvider value={useNavigationTheme()}>
      {/* For overlays opened from headers. */}
      <OverlayHost>
        <Stack />
      </OverlayHost>
    </NavigationThemeProvider>
  )
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  )
}
```

With React Navigation alone, pass it to `<NavigationContainer theme={useNavigationTheme()}>`. `toNavigationTheme(theme)` does the same conversion outside components.

- **OverlayHosts:** one around the navigator (for menus in headers, which are drawn outside the screens), and one in each screen for what the screen opens. A screen's host ends above the tab bar, so sheets and toasts never sit under it, and its overlays unmount with the screen when you navigate away.
- **iOS native modals** (`presentation: 'modal'`) are drawn above the whole app, the root host included: give the modal screen its own host.
- **Android Back** closes the open overlay first; the next Back goes back a screen.
- **Fonts:** keep the splash screen up until your fonts load, so tab indicators and popovers aren't measured with the fallback font.

The docs site's guide (*Expo Router and React Navigation*) covers every case, and [`apps/router-example`](apps/router-example) runs each of them.

## Toasts

Toasts live **inside a `<Toaster>`**. A Toaster shows toasts above its own content, and **its toasts go away with it**:

- **Around one screen:** that screen's toasts disappear when you navigate away from it.
- **Around the whole app:** toasts stay on screen while you navigate.

`Toaster` is separate from `OverlayHost`: it doesn't need one, and an OverlayHost doesn't show toasts.

```tsx
// Wrap the part of the app that shows toasts
<Toaster placement="bottom">
  <App />
</Toaster>

// Anywhere inside it
function SaveButton() {
  const { toast } = useToast()
  return <Button label="Save" onPress={() => toast({ title: 'Saved', tone: 'success' })} />
}
```

- **`toast({ … })`:** takes `title`, `description`, `tone`, `action: { label, onPress }` and `duration` (ms; `Infinity` keeps it until dismissed), and returns an id.
- **Replacing a toast:** call `toast` again with the same `id`, e.g. "Uploading…" → "Uploaded".
- **`dismiss(id)`** closes one toast, and `dismiss()` closes them all.
- **`useToast()` outside a Toaster** throws an error that explains where to add one.
- **`Toaster` props:**
  - `placement`: `top` · `bottom`;
  - `max`: the most visible at once (default 3; older toasts leave first);
  - `duration`: default 5000 ms;
  - `offset`: the distance from the edge, e.g. to clear a tab bar or the safe area.
- **Closing:** toasts close themselves, but not while hovered or while a button in them has focus. Each has a labelled dismiss button, and on iOS and Android you can swipe it away.
- **Screen readers** announce every toast, and danger toasts right away.

## Theming

```tsx
<ThemeProvider
  colorScheme="system" // 'light' | 'dark' | 'system'
  accent="blue" // 'neutral' (default) | 'blue' | 'green' | 'violet' | 'orange' | your own shades
  theme={{ colors: { primary: '#0F766E' }, radius: { md: 6 } }} // override any token
>
  <App />
</ThemeProvider>
```

| Prop | Default | Description |
|---|---|---|
| `colorScheme` | `"system"` | Use the light or dark theme, or follow the device setting. |
| `accent` | `"neutral"` | Color of primary actions, selected states and focus rings. Surfaces and text stay neutral. Your own shades: `{ 50, 200, 400, 600, 700 }`; light mode uses 700 (600 for the ring), dark mode uses 400. |
| `theme` | | Overrides any part of the theme. Values you don't override are kept. |

`theme` and a custom `accent` can be written inline: ThemeProvider compares them by content, so a new object with the same values on each render doesn't re-render your app.

Read the current theme with `useTheme()`:

```tsx
const { colors, space, radius } = useTheme()
```

`lightTheme`, `darkTheme`, `palette` (the neutral grays) and `accentPalettes` are exported too.

**Custom fonts:** set `theme={{ fontFamily: { regular, medium, semibold, bold } }}`. On the web the default font stack is `Inter, ui-sans-serif, system-ui, …, sans-serif`, which uses Inter when your app loads it and the system font otherwise. iOS and Android use the system font.

## Design system

The default theme is monochrome: white and near-white surfaces in light mode, near-black and charcoal in dark mode, neutral grays for text and borders, and color only where it means something. Components read **semantic roles**, never raw palette values, so changing a role changes it everywhere.

### Colors

| Role | Light | Dark | Used for |
|---|---|---|---|
| `background` | `#FFFFFF` | `#0A0A0A` | App background |
| `foreground` | `#171717` | `#FAFAFA` | Main text and icons |
| `surface` | `#FFFFFF` | `#171717` | Component surfaces |
| `surfaceMuted` | `#FAFAFA` | `#262626` | Table headers, stripes |
| `surfaceElevated` | `#FFFFFF` | `#262626` | Menus and popovers |
| `surfaceInverse` | `#171717` | `#FAFAFA` | Inverted surfaces |
| `foregroundMuted` | `#525252` | `#A3A3A3` | Labels, placeholders, captions |
| `foregroundSubtle` | `#737373` | `#737373` | Low-emphasis content |
| `border` | `#E5E5E5` | `#262626` | Dividers and containers |
| `borderStrong` | `#D4D4D4` | `#404040` | Emphasized borders |
| `input` | `#737373` | `#737373` | Edges of inputs, checkboxes and radios |
| `ring` | `#171717` | `#A3A3A3` | Keyboard focus ring |
| `primary` / `primaryForeground` | `#171717` / `#FFFFFF` | `#FAFAFA` / `#171717` | Main actions |
| `secondary` / `secondaryForeground` | `#F5F5F5` / `#171717` | `#262626` / `#FAFAFA` | Secondary actions |
| `danger` · `success` · `warning` · `info` | red · green · amber · blue 600 | the same, 400 | Status |
| `dangerForeground` … `infoForeground` | white · `#0A0A0A` · `#0A0A0A` · white | `#0A0A0A` | Text on a status color |

The contrast of every text, focus-ring and field-edge pair is tested against WCAG 2.2 AA, in both modes and with every accent. `success` and `warning` reach only about 3.2:1 on white: enough for icons and borders, but not for small text. Put text on a status color with its `…Foreground` role, as solid Badges do.

### Typography

| Size | `xs` | `sm` | `base` | `lg` | `xl` | `2xl` | `3xl` | `4xl` | `5xl` |
|---|---|---|---|---|---|---|---|---|---|
| Font size | 12 | 14 | 16 | 18 | 20 | 24 | 30 | 36 | 48 |
| Line height | 16 | 20 | 24 | 28 | 28 | 32 | 36 | 40 | 53 |

Weights: `regular` 400 · `medium` 500 · `semibold` 600 · `bold` 700.

### Spacing, radius and sizes

- **Spacing:** the full 4px scale (with 2px half steps) is `useTheme().space`, so `space[1.5]` is 6 and `space[3]` is 12. Spacing props use the named steps listed under [Style props](#style-props).
- **Radius:** `none` 0 · `xs` 2 · `sm` 4 · `md` 8 (inputs, buttons) · `lg` 12 (cards, menus) · `xl` 16 · `2xl` 20 · `3xl` 24 · `full`.
- **Controls:** `sm` 32 · `md` 40 · `lg` 48 · `xl` 56. On iOS and Android, controls shorter than 44 get a 44-point touch area.
- **Icons:** `xs` 12 · `sm` 16 · `md` 20 · `lg` 24 · `xl` 32 (`useTheme().iconSize`).

### Elevation and motion

- **Elevation:** `shadow="sm" | "md" | "lg" | "xl"` draws shadows on iOS, `elevation` on Android and `box-shadow` on the web. Prefer borders and surface colors, and keep shadows for things that float, such as menus.
- **Motion:** `useTheme().motion` has durations (`fast` 100ms, `normal` 180ms, `slow` 250ms, `slower` 350ms) and easing curves. `useReducedMotion()` is true when the user has asked the system for less motion; components skip their animations then.

### Interaction states

| State | Behavior |
|---|---|
| Hover | Web only: buttons, fields and menu options change their surface. Touch screens never show hover. |
| Focus | Web: a 2px `ring` outline when focus comes from the keyboard; text fields show it whenever they have focus. iOS and Android use their own focus indicators. |
| Pressed | Slightly lower opacity. |
| Disabled | The same look at 50% opacity. |
| Selected | Uses `primary`; the selected Select option also gets a checkmark, so color isn't the only signal. |
| Invalid | `<Input invalid />` draws a `danger` edge and sets `aria-invalid`. |

## Accessibility

- Every control has the right role and state (`button`, `checkbox`, `radio`, `radiogroup`, checked, disabled, busy, expanded) on iOS, Android and the web.
- **Web keyboard:** Tab reaches every control, Enter and Space activate them, and Escape closes the Select menu. A visible focus ring appears for keyboard users.
- **Touch targets** are at least 44 points on iOS and Android.
- **Contrast** of text, focus rings and field edges meets WCAG 2.2 AA, checked in the tests.
- **Motion:** the system's reduce-motion setting is respected.
- **Tested:** automated accessibility checks (axe-core) run on every component in CI.

Give icon-only or unlabeled controls a name, e.g. `<RadioGroup accessibilityLabel="Billing" />` or `<Checkbox value="terms" />`.

## Refs

Every component takes a `ref`, which React 19 passes as a normal prop:

| Component | `ref.current` is |
|---|---|
| Input, Textarea, OtpInput, Combobox | the `TextInput`, so you can `focus()` it |
| Button, Checkbox, Switch, Select, FileInput | the pressable control |
| DatePicker | the pressable field on iOS and Android, the `<input>` on the web |
| Slider | the outer `View` |
| Container | the `View`, or the `ScrollView` when `scrollable` |
| Text | the `Text` |
| RadioGroup, Table, Avatar, Badge, Alert, Divider, Progress, Spinner | the outer `View` |
| Dialog, Sheet | the panel |

```tsx
const password = useRef<TextInput>(null)

<Input placeholder="Email" onSubmitEditing={() => password.current?.focus()} />
<Input ref={password} placeholder="Password" secureTextEntry />
```

Every component also takes a `testID`, set on the same element as the `ref`, so end-to-end tests can find it: Detox and Maestro use `testID` on iOS and Android, and on the web it renders as `data-testid` for Playwright or Testing Library.

```tsx
<Button testID="checkout-submit" label="Pay now" onPress={pay} />
```

## TypeScript

Every component's props are typed, and these types are exported: every component's props (`ButtonProps`, `SwitchProps`, …), `Tone`, `Theme`, `ThemeColors`, `ThemeMode`, `ThemeAccent`, `AccentName`, `AccentPalette`, `ControlSize`, `FontSizeKey`, `ShadowKey`, `SpaceStep`, `PickedFile`, `FilePicker`, `FilePickerOptions` and `ExpoDocumentPickerModule`.

## Upgrading from 1.x

2.0.0 removes the `Icon` component, changes the default look (a near-black primary color instead of purple, rounder corners, 16px body text) and publishes only the built package. Old color and font-size names (`textPrimary`, `backgroundSurface`, `fontSize.md`, …) still work but are deprecated. See the [changelog](https://github.com/ahmedgourmat/dazo-ui/blob/main/src/CHANGELOG.md) for the full list and a migration guide.

## Contributing

Issues and pull requests are welcome. This repository is a pnpm workspace managed with Turbo:

| Folder | Contents |
|---|---|
| `src` | The `dazo-ui` package |
| `apps/web` | Vite showcase |
| `apps/mobile` | Expo showcase |
| `apps/storybook` | Storybook |
| `apps/native-tests` | Tests of the native build, rendered by React Native |
| `apps/visual` | Screenshot tests of every component, in light and dark |

```bash
pnpm install
pnpm dev                          # every app in watch mode
pnpm --filter web dev             # one app: web, mobile or storybook
pnpm --filter dazo-ui test        # library tests (web and native builds)
pnpm turbo run test:visual        # screenshot tests (see CONTRIBUTING.md)
pnpm turbo run typecheck lint test build check:package size   # what CI runs
```

CI also bundles the Expo app for Android and checks the package with publint, arethetypeswrong and size limits.

## License

[MIT](https://github.com/ahmedgourmat/dazo-ui/blob/main/LICENSE) © ahmedgourmat
