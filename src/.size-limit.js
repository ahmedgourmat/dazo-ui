// Size budgets (minified, brotli). The dazo-ui entries measure the library's own
// code: size-limit leaves its peer dependencies (react, react-native, …) out.
//
// The "app" entries measure what a web app really ships: React, react-dom and
// dazo-ui (docs/platform-split/BASELINE.md). They bundle the tiny apps in
// scripts/size-apps like a web app's bundler would: production React, peers
// included, and no react-native alias, so a web build that loaded React Native
// would fail here.
//
// Every budget is the measured size plus about 2%, set in 3.0.0. The "web:"
// entries grew in 3.0 while the apps shrank: their styling used to be
// react-native-web's, which they leave out as a peer, and is now dazo-ui's own CSS.
const webApp = (config) => ({
  ...config,
  external: undefined,
  platform: 'browser',
  transform: { ...config.transform, define: { 'process.env.NODE_ENV': '"production"' } },
})

export default [
  { "name": "app: react + react-dom only", "path": "scripts/size-apps/react-only.js", "modifyRolldownConfig": webApp, "limit": "51.85 kB" },
  { "name": "app: ThemeProvider + Button", "path": "scripts/size-apps/theme-button.js", "modifyRolldownConfig": webApp, "limit": "57.8 kB" },
  { "name": "app: ThemeProvider + whole library", "path": "scripts/size-apps/whole-library.js", "modifyRolldownConfig": webApp, "limit": "85.95 kB" },
  { "name": "web: whole library", "path": "dist/web/index.js", "import": "*", "limit": "34.3 kB" },
  { "name": "web: Button only", "path": "dist/web/index.js", "import": "{ Button }", "limit": "5.3 kB" },
  { "name": "web: Avatar only", "path": "dist/web/index.js", "import": "{ Avatar }", "limit": "4.45 kB" },
  { "name": "web: Badge only", "path": "dist/web/index.js", "import": "{ Badge }", "limit": "4.65 kB" },
  { "name": "web: Divider only", "path": "dist/web/index.js", "import": "{ Divider }", "limit": "4.1 kB" },
  { "name": "web: FormField only", "path": "dist/web/index.js", "import": "{ FormField }", "limit": "4.55 kB" },
  { "name": "web: Progress only", "path": "dist/web/index.js", "import": "{ Progress }", "limit": "4.4 kB" },
  { "name": "web: Skeleton only", "path": "dist/web/index.js", "import": "{ Skeleton }", "limit": "4.2 kB" },
  { "name": "web: Spinner only", "path": "dist/web/index.js", "import": "{ Spinner }", "limit": "4.4 kB" },
  { "name": "web: Switch only", "path": "dist/web/index.js", "import": "{ Switch }", "limit": "5.2 kB" },
  { "name": "web: Textarea only", "path": "dist/web/index.js", "import": "{ Textarea }", "limit": "6.15 kB" },
  { "name": "web: Alert", "path": "dist/web/index.js", "import": "{ Alert }", "limit": "5.05 kB" },
  { "name": "web: OverlayHost + Dialog", "path": "dist/web/index.js", "import": "{ OverlayHost, Dialog }", "limit": "6.05 kB" },
  { "name": "web: OverlayHost + Sheet", "path": "dist/web/index.js", "import": "{ OverlayHost, Sheet }", "limit": "6.6 kB" },
  { "name": "web: Toaster", "path": "dist/web/index.js", "import": "{ Toaster, useToast }", "limit": "7.4 kB" },
  { "name": "web: OverlayHost + Popover", "path": "dist/web/index.js", "import": "{ OverlayHost, Popover }", "limit": "6.5 kB" },
  { "name": "web: OverlayHost + Menu", "path": "dist/web/index.js", "import": "{ OverlayHost, Menu }", "limit": "7.65 kB" },
  { "name": "web: OverlayHost + Tooltip", "path": "dist/web/index.js", "import": "{ OverlayHost, Tooltip }", "limit": "7.1 kB" },
  { "name": "web: Select", "path": "dist/web/index.js", "import": "{ Select }", "limit": "9.6 kB" },
  { "name": "web: Tabs", "path": "dist/web/index.js", "import": "{ Tabs }", "limit": "7.25 kB" },
  { "name": "web: SegmentedControl", "path": "dist/web/index.js", "import": "{ SegmentedControl }", "limit": "6.15 kB" },
  { "name": "web: Accordion", "path": "dist/web/index.js", "import": "{ Accordion }", "limit": "5.35 kB" },
  { "name": "web: ListItem + ListGroup", "path": "dist/web/index.js", "import": "{ ListItem, ListGroup }", "limit": "4.65 kB" },
  { "name": "web: Slider", "path": "dist/web/index.js", "import": "{ Slider }", "limit": "6.8 kB" },
  { "name": "web: OtpInput", "path": "dist/web/index.js", "import": "{ OtpInput }", "limit": "5.25 kB" },
  { "name": "web: OverlayHost + Combobox", "path": "dist/web/index.js", "import": "{ OverlayHost, Combobox }", "limit": "10.65 kB" },
  { "name": "web: DatePicker", "path": "dist/web/index.js", "import": "{ DatePicker }", "limit": "6.15 kB" },
  { "name": "web: dazo-ui/navigation", "path": "dist/web/navigation/index.js", "import": "{ useNavigationTheme }", "limit": "1.7 kB" },
  { "name": "web: dazo-ui/server", "path": "dist/web/server/index.js", "import": "{ getStyleElement }", "limit": "0.1 kB" },
  { "name": "web: dazo-ui/next", "path": "dist/web/server/next.js", "import": "{ DazoStyles }", "limit": "0.05 kB" },
  { "name": "native: whole library", "path": "dist/native/index.js", "import": "*", "limit": "28.75 kB" },
  { "name": "native: Button only", "path": "dist/native/index.js", "import": "{ Button }", "limit": "3.65 kB" },
  { "name": "native: Avatar only", "path": "dist/native/index.js", "import": "{ Avatar }", "limit": "3.1 kB" },
  { "name": "native: Badge only", "path": "dist/native/index.js", "import": "{ Badge }", "limit": "3.2 kB" },
  { "name": "native: Divider only", "path": "dist/native/index.js", "import": "{ Divider }", "limit": "2.5 kB" },
  { "name": "native: FormField only", "path": "dist/native/index.js", "import": "{ FormField }", "limit": "3.15 kB" },
  { "name": "native: Progress only", "path": "dist/native/index.js", "import": "{ Progress }", "limit": "3.2 kB" },
  { "name": "native: Skeleton only", "path": "dist/native/index.js", "import": "{ Skeleton }", "limit": "2.9 kB" },
  { "name": "native: Spinner only", "path": "dist/native/index.js", "import": "{ Spinner }", "limit": "2.9 kB" },
  { "name": "native: Switch only", "path": "dist/native/index.js", "import": "{ Switch }", "limit": "3.8 kB" },
  { "name": "native: Textarea only", "path": "dist/native/index.js", "import": "{ Textarea }", "limit": "3.95 kB" },
  { "name": "native: Alert", "path": "dist/native/index.js", "import": "{ Alert }", "limit": "3.65 kB" },
  { "name": "native: OverlayHost + Dialog", "path": "dist/native/index.js", "import": "{ OverlayHost, Dialog }", "limit": "4.25 kB" },
  { "name": "native: OverlayHost + Sheet", "path": "dist/native/index.js", "import": "{ OverlayHost, Sheet }", "limit": "5.05 kB" },
  { "name": "native: Toaster", "path": "dist/native/index.js", "import": "{ Toaster, useToast }", "limit": "5.7 kB" },
  { "name": "native: OverlayHost + Popover", "path": "dist/native/index.js", "import": "{ OverlayHost, Popover }", "limit": "4.6 kB" },
  { "name": "native: OverlayHost + Menu", "path": "dist/native/index.js", "import": "{ OverlayHost, Menu }", "limit": "5.2 kB" },
  { "name": "native: OverlayHost + Tooltip", "path": "dist/native/index.js", "import": "{ OverlayHost, Tooltip }", "limit": "4.85 kB" },
  { "name": "native: Select", "path": "dist/native/index.js", "import": "{ Select }", "limit": "6.75 kB" },
  { "name": "native: Tabs", "path": "dist/native/index.js", "import": "{ Tabs }", "limit": "5 kB" },
  { "name": "native: SegmentedControl", "path": "dist/native/index.js", "import": "{ SegmentedControl }", "limit": "3.85 kB" },
  { "name": "native: Accordion", "path": "dist/native/index.js", "import": "{ Accordion }", "limit": "3.65 kB" },
  { "name": "native: ListItem + ListGroup", "path": "dist/native/index.js", "import": "{ ListItem, ListGroup }", "limit": "2.9 kB" },
  { "name": "native: Slider", "path": "dist/native/index.js", "import": "{ Slider }", "limit": "5.45 kB" },
  { "name": "native: OtpInput", "path": "dist/native/index.js", "import": "{ OtpInput }", "limit": "3.85 kB" },
  { "name": "native: OverlayHost + Combobox", "path": "dist/native/index.js", "import": "{ OverlayHost, Combobox }", "limit": "8.25 kB" },
  { "name": "native: DatePicker", "path": "dist/native/index.js", "import": "{ DatePicker }", "limit": "6.95 kB" },
  { "name": "native: DatePicker + OverlayHost (iOS dialog)", "path": "dist/native/index.js", "import": "{ OverlayHost, DatePicker }", "limit": "7.2 kB" },
  { "name": "native: dazo-ui/navigation", "path": "dist/native/navigation/index.js", "import": "{ useNavigationTheme }", "limit": "1.7 kB" }
]
