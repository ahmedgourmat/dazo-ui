'use client'

import { useMemo, type JSX } from 'react'
import { useColorScheme } from '../../hooks/color-scheme'
import { themeStyleSheet } from '../../styles/css-vars'
import { ThemeContext } from './Theme.context'
import { resolveTheme, themeKeys, type ThemeProviderProps } from './Theme.logic'
import { ThemeScopeContext } from './Theme.scope'

// Scopes the theme's CSS variables to the provider's children without adding a
// box to the layout, so nested providers (another accent, overrides) win inside.
const SCOPE = { display: 'contents' } as const

export const ThemeProvider = ({
  children,
  theme: overrides,
  colorScheme = 'system',
  accent = 'neutral',
}: ThemeProviderProps): JSX.Element => {
  // null on the server and while hydrating: the CSS below already follows the system.
  const systemScheme = useColorScheme()
  const { overridesKey, accentKey } = themeKeys(overrides, accent)
  const mode = colorScheme === 'system' ? (systemScheme ?? 'light') : colorScheme

  // What useTheme() returns, for components that still style in JavaScript.
  const resolvedTheme = useMemo(() => resolveTheme(mode, overridesKey, accentKey), [mode, overridesKey, accentKey])

  // Light and dark both for 'system', so the server sends the right colors and
  // nothing flashes; one of them when a scheme is forced.
  const sheet = useMemo(() => {
    if (colorScheme !== 'system') return themeStyleSheet(resolveTheme(colorScheme, overridesKey, accentKey))
    return themeStyleSheet(resolveTheme('light', overridesKey, accentKey), resolveTheme('dark', overridesKey, accentKey))
  }, [colorScheme, overridesKey, accentKey])

  return (
    <ThemeContext.Provider value={resolvedTheme}>
      {/* React 19 puts it in <head> once, also when rendering on the server. */}
      <style href={`dz-theme-${sheet.id}`} precedence='dazo'>{sheet.css}</style>
      <div data-dz-theme={sheet.id} style={SCOPE}>
        <ThemeScopeContext.Provider value={sheet.id}>{children}</ThemeScopeContext.Provider>
      </div>
    </ThemeContext.Provider>
  )
}
