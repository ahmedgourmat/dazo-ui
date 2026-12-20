import { buildTheme, darkTheme, lightTheme, type Theme, type ThemeAccent, type ThemeMode } from '../../styles/theme'
import { mergeTheme, type DeepPartial } from './mergeTheme'

export type ThemeProviderProps = {
  children: React.ReactNode
  // consumer can override any part of the theme
  theme?: DeepPartial<Theme>
  // consumer can force a mode instead of following device setting
  colorScheme?: 'light' | 'dark' | 'system'
  /**
   * Color for primary actions, selected states and focus rings: 'blue',
   * 'green', 'violet', 'orange' or your own shades ({ 50, 200, 400, 600, 700 }).
   * Surfaces and text stay neutral. Default: 'neutral' (monochrome).
   */
  accent?: ThemeAccent
}

// Built-in accents are built once per mode and shared.
const builtThemes = new Map<string, Theme>()
const baseTheme = (mode: ThemeMode, accent: ThemeAccent): Theme => {
  if (accent === 'neutral') return mode === 'dark' ? darkTheme : lightTheme
  if (typeof accent !== 'string') return buildTheme(mode, accent)
  const key = `${mode}:${accent}`
  let theme = builtThemes.get(key)
  if (!theme) {
    theme = buildTheme(mode, accent)
    builtThemes.set(key, theme)
  }
  return theme
}

/**
 * `theme` and a custom `accent` compared by what they contain, not by object
 * identity: `<ThemeProvider theme={{ fontFamily: … }}>` makes a new object on
 * every render, and comparing identities would rebuild the theme, and so
 * re-render every component, each time the app renders (#43). Themes are plain
 * data (strings, numbers, arrays and objects), so JSON describes them exactly.
 */
const contentKey = (value: unknown): string => (value === undefined ? '' : JSON.stringify(value))

/** The content keys of a provider's props: memoize on these, not on the objects. */
export const themeKeys = (
  overrides: DeepPartial<Theme> | undefined,
  accent: ThemeAccent,
): { overridesKey: string; accentKey: string } => ({
  overridesKey: contentKey(overrides),
  accentKey: typeof accent === 'string' ? accent : contentKey(accent),
})

/** The theme for one mode. Rebuilt from the keys, so the same content always gives the same theme object. */
export const resolveTheme = (mode: ThemeMode, overridesKey: string, accentKey: string): Theme => {
  const accent = accentKey.startsWith('{') ? (JSON.parse(accentKey) as ThemeAccent) : (accentKey as ThemeAccent)
  const base = baseTheme(mode, accent)

  // if consumer passed overrides, deep merge them on top of the base
  if (!overridesKey) return base

  // Every section (colors, spacing, radius, fontSize, …, and any you add)
  // keeps the values you don't override.
  return mergeTheme(base, JSON.parse(overridesKey) as DeepPartial<Theme>)
}
