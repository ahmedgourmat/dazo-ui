import { useMemo } from 'react'
import { Platform } from 'react-native'
import { useTheme } from '../providers'
import type { Theme } from '../styles/theme'

type FontWeight = 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900'

export type NavigationFontStyle = { fontFamily: string; fontWeight: FontWeight }

/**
 * The theme React Navigation (and Expo Router) takes, with the same shape as
 * `Theme` from `@react-navigation/native` 7. dazo-ui doesn't import React
 * Navigation: pass this to its `ThemeProvider` or `NavigationContainer`.
 */
export type NavigationTheme = {
  dark: boolean
  colors: {
    /** Active tab, header buttons. */
    primary: string
    /** Behind every screen. */
    background: string
    /** Headers and the tab bar. */
    card: string
    /** Header titles and tab labels. */
    text: string
    /** Under the header, above the tab bar. */
    border: string
    /** Tab badges. */
    notification: string
  }
  fonts: {
    regular: NavigationFontStyle
    medium: NavigationFontStyle
    bold: NavigationFontStyle
    heavy: NavigationFontStyle
  }
}

// The system font, as React Navigation's own default themes name it, for themes that don't set one.
const systemFont: { regular: string; medium: string; bold: string } =
  Platform.select({
    ios: { regular: 'System', medium: 'System', bold: 'System' },
    android: { regular: 'sans-serif', medium: 'sans-serif-medium', bold: 'sans-serif' },
    default: {
      regular: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      medium: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      bold: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
  })

/** A dazo-ui theme as a React Navigation theme: the same colors and fonts in headers, tab bars and screens. */
export const toNavigationTheme = (theme: Theme): NavigationTheme => {
  const { colors, fontFamily, fontWeight } = theme
  const font = (family: string | undefined, fallback: string, weight: string | number): NavigationFontStyle => ({
    fontFamily: family ?? fallback,
    fontWeight: String(weight) as FontWeight,
  })
  return {
    dark: theme.mode === 'dark',
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.foreground,
      border: colors.border,
      notification: colors.danger,
    },
    fonts: {
      regular: font(fontFamily.regular, systemFont.regular, fontWeight.regular),
      medium: font(fontFamily.medium, systemFont.medium, fontWeight.medium),
      bold: font(fontFamily.bold, systemFont.bold, fontWeight.bold),
      heavy: font(fontFamily.bold, systemFont.bold, '800'),
    },
  }
}

/**
 * The current dazo-ui theme (from the nearest ThemeProvider) as a React
 * Navigation theme. The same object until the theme changes, so navigators
 * don't re-render for nothing.
 *
 * ```tsx
 * import { ThemeProvider as NavigationThemeProvider } from '@react-navigation/native'
 * import { useNavigationTheme } from 'dazo-ui/navigation'
 *
 * function RootNavigator() {
 *   return (
 *     <NavigationThemeProvider value={useNavigationTheme()}>
 *       <Stack />
 *     </NavigationThemeProvider>
 *   )
 * }
 * ```
 */
export const useNavigationTheme = (): NavigationTheme => {
  const theme = useTheme()
  return useMemo(() => toNavigationTheme(theme), [theme])
}
