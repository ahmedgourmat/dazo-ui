import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { ThemeProvider } from '../providers'
import { darkTheme, lightTheme } from '../styles/theme'
import { toNavigationTheme, useNavigationTheme } from './index'

describe('dazo-ui/navigation', () => {
  it('maps the dazo colors onto React Navigation’s', () => {
    const navigation = toNavigationTheme(lightTheme)

    expect(navigation.dark).toBe(false)
    expect(navigation.colors).toEqual({
      primary: lightTheme.colors.primary,
      background: lightTheme.colors.background,
      card: lightTheme.colors.surface,
      text: lightTheme.colors.foreground,
      border: lightTheme.colors.border,
      notification: lightTheme.colors.danger,
    })
    expect(toNavigationTheme(darkTheme).dark).toBe(true)
  })

  it('uses the theme’s fonts, or the system font when it sets none', () => {
    const custom = toNavigationTheme({ ...lightTheme, fontFamily: { ...lightTheme.fontFamily, regular: 'Inter', bold: undefined } })

    expect(custom.fonts.regular).toEqual({ fontFamily: 'Inter', fontWeight: '400' })
    expect(custom.fonts.bold.fontWeight).toBe('700')
    expect(custom.fonts.bold.fontFamily).toEqual(expect.any(String))
    expect(custom.fonts.heavy.fontWeight).toBe('800')
  })

  it('useNavigationTheme follows the ThemeProvider, and keeps the same object while the theme is the same', () => {
    let scheme: 'light' | 'dark' = 'light'
    const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider colorScheme={scheme}>{children}</ThemeProvider>
    const { result, rerender } = renderHook(() => useNavigationTheme(), { wrapper })
    const first = result.current

    rerender()
    expect(result.current).toBe(first)

    scheme = 'dark'
    rerender()
    expect(result.current.dark).toBe(true)
  })
})
