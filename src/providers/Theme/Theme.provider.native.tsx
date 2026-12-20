'use client'

import { useMemo, type JSX } from 'react'
import { useColorScheme } from '../../hooks/color-scheme'
import { ThemeContext } from './Theme.context'
import { resolveTheme, themeKeys, type ThemeProviderProps } from './Theme.logic'

export const ThemeProvider = ({
  children,
  theme: overrides,
  colorScheme = 'system',
  accent = 'neutral',
}: ThemeProviderProps): JSX.Element => {
  const deviceScheme = useColorScheme()
  const { overridesKey, accentKey } = themeKeys(overrides, accent)

  const resolvedTheme = useMemo(() => {
    // decide which base theme to use
    const isDark =
      colorScheme === 'dark' ||
      (colorScheme === 'system' && deviceScheme === 'dark')
    return resolveTheme(isDark ? 'dark' : 'light', overridesKey, accentKey)
  }, [deviceScheme, colorScheme, overridesKey, accentKey])

  return (
    <ThemeContext.Provider value={resolvedTheme}>
      {children}
    </ThemeContext.Provider>
  )
}
