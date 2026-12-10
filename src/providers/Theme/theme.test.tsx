import { render, renderHook, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { darkTheme, lightTheme } from '../../styles/theme'
import { isWeb, setSystemColorScheme } from '../../test/utils'
import { ThemeProvider } from './Theme.provider'
import { useTheme } from './Theme.context'

type ProviderProps = Omit<Parameters<typeof ThemeProvider>[0], 'children'>

const themeFrom = (props: ProviderProps) =>
  renderHook(() => useTheme(), {
    wrapper: ({ children }: { children: ReactNode }) => <ThemeProvider {...props}>{children}</ThemeProvider>,
  }).result.current

const ShowMode = () => <span>{useTheme().mode}</span>

describe('ThemeProvider', () => {
  // #43: an inline `theme={{ … }}` is a new object on every render.
  it('keeps the same theme object when an inline theme re-renders with the same content', () => {
    const onTheme = vi.fn()
    const Probe = ({ report }: { report: (theme: unknown) => void }) => {
      report(useTheme())
      return null
    }
    // New `theme` and `accent` objects on every render, as written inline in an app.
    const App = ({ font }: { font: string }) => (
      <ThemeProvider theme={{ fontFamily: { regular: font } }} accent={{ 50: '#eef', 200: '#ccf', 400: '#88f', 600: '#44f', 700: '#22c' }}>
        <Probe report={onTheme} />
      </ThemeProvider>
    )
    const { rerender } = render(<App font='Inter' />)
    rerender(<App font='Inter' />)
    rerender(<App font='Inter' />)

    const seen = onTheme.mock.calls.map(([theme]) => theme as { fontFamily: { regular: string } })
    expect(seen.length).toBeGreaterThanOrEqual(3)
    expect(new Set(seen).size).toBe(1)
    expect(seen[0].fontFamily.regular).toBe('Inter')

    // Different content: a new theme.
    rerender(<App font='Poppins' />)
    const last = onTheme.mock.calls.at(-1)?.[0] as { fontFamily: { regular: string } }
    expect(last).not.toBe(seen[0])
    expect(last.fontFamily.regular).toBe('Poppins')
  })

  it('falls back to the light theme when there is no provider', () => {
    expect(renderHook(() => useTheme()).result.current).toBe(lightTheme)
  })

  it('uses the forced light or dark theme', () => {
    expect(themeFrom({ colorScheme: 'light' })).toBe(lightTheme)
    expect(themeFrom({ colorScheme: 'dark' })).toBe(darkTheme)
  })

  it('follows the system setting by default and updates when it changes', () => {
    render(
      <ThemeProvider>
        <ShowMode />
      </ThemeProvider>,
    )
    expect(screen.getByText('light')).toBeTruthy()

    setSystemColorScheme('dark')
    expect(screen.getByText('dark')).toBeTruthy()
  })

  it('ignores the system setting when a scheme is forced', () => {
    setSystemColorScheme('dark')
    expect(themeFrom({ colorScheme: 'light' })).toBe(lightTheme)
  })

  it('merges color and spacing overrides into the base theme', () => {
    const theme = themeFrom({
      colorScheme: 'dark',
      theme: { colors: { primary: '#123456' }, spacing: { md: 20 } },
    })

    // primaryLight and primaryDark are deprecated names that follow primary.
    expect(theme.colors).toEqual({ ...darkTheme.colors, primary: '#123456', primaryLight: '#123456', primaryDark: '#123456' })
    expect(theme.spacing).toEqual({ ...darkTheme.spacing, md: 20 })
    expect(theme.mode).toBe('dark')
  })

  it('merges font family overrides into the base theme', () => {
    const theme = themeFrom({ colorScheme: 'light', theme: { fontFamily: { bold: 'Poppins-Bold' } } })
    // Headings use semibold; until it has its own family it uses the bold one.
    expect(theme.fontFamily).toEqual({ ...lightTheme.fontFamily, bold: 'Poppins-Bold', semibold: 'Poppins-Bold' })
  })

  describe('partial overrides keep the rest of every section (#31)', () => {
    it('radius', () => {
      const theme = themeFrom({ colorScheme: 'light', theme: { radius: { md: 6 } } })
      expect(theme.radius).toEqual({ ...lightTheme.radius, md: 6 })
    })

    it('fontSize, fontWeight and lineHeight', () => {
      const theme = themeFrom({
        colorScheme: 'light',
        theme: { fontSize: { lg: 19 }, fontWeight: { bold: '800' }, lineHeight: { tight: 1.2 } },
      })
      expect(theme.fontSize).toEqual({ ...lightTheme.fontSize, lg: 19 })
      expect(theme.fontWeight).toEqual({ ...lightTheme.fontWeight, bold: '800' })
      expect(theme.lineHeight).toEqual({ ...lightTheme.lineHeight, tight: 1.2 })
    })

    it('leaves sections you did not override exactly as they were', () => {
      const theme = themeFrom({ colorScheme: 'dark', theme: { radius: { md: 6 } } })
      expect(theme.colors).toEqual(darkTheme.colors)
      expect(theme.spacing).toEqual(darkTheme.spacing)
      expect(theme.fontSize).toEqual(darkTheme.fontSize)
    })

    it('ignores undefined values instead of erasing the base value', () => {
      const theme = themeFrom({ colorScheme: 'light', theme: { radius: { md: undefined }, colors: undefined } })
      expect(theme.radius).toEqual(lightTheme.radius)
      expect(theme.colors).toEqual(lightTheme.colors)
    })

    it('adds new color names next to the built-in ones', () => {
      const theme = themeFrom({ colorScheme: 'light', theme: { colors: { brand: '#ff6600' } as never } })
      expect(theme.colors).toEqual({ ...lightTheme.colors, brand: '#ff6600' })
    })

    it('never changes the built-in light and dark themes', () => {
      const before = JSON.stringify([lightTheme, darkTheme])
      themeFrom({ colorScheme: 'light', theme: { radius: { md: 99 }, colors: { primary: '#000' } } })
      themeFrom({ colorScheme: 'dark', theme: { spacing: { md: 99 } } })
      expect(JSON.stringify([lightTheme, darkTheme])).toBe(before)
    })
  })
})

describe.runIf(isWeb)('ThemeProvider on the web: CSS variables', () => {
  /** The rules React put in <head> for the provider around `element`. */
  const cssFor = (element: HTMLElement) => {
    const scope = element.closest('[data-dz-theme]') as HTMLElement
    const id = scope.getAttribute('data-dz-theme')
    const sheets = [...document.head.querySelectorAll('style[data-precedence="dazo"]')]
    return { scope, sheets: sheets.filter((sheet) => sheet.textContent?.includes(`[data-dz-theme="${id}"]`)) }
  }

  it('puts the variables in <head> once and scopes them to its children, without a box of its own', () => {
    render(
      <ThemeProvider colorScheme='light'>
        <span>child</span>
      </ThemeProvider>,
    )
    const { scope, sheets } = cssFor(screen.getByText('child'))
    expect(scope.style.display).toBe('contents')
    expect(sheets).toHaveLength(1)
    expect(sheets[0].textContent).toContain(`--dz-color-primary:${lightTheme.colors.primary};`)
    expect(sheets[0].textContent).not.toContain('@media')
  })

  it('follows the system in CSS as well, so the first paint already has the right colors', () => {
    render(
      <ThemeProvider>
        <span>child</span>
      </ThemeProvider>,
    )
    const { sheets } = cssFor(screen.getByText('child'))
    expect(sheets[0].textContent).toContain(`@media (prefers-color-scheme: dark)`)
    expect(sheets[0].textContent).toContain(`--dz-color-background:${darkTheme.colors.background};`)
  })

  it('gives a nested provider its own scope', () => {
    render(
      <ThemeProvider colorScheme='light'>
        <span>outer</span>
        <ThemeProvider colorScheme='light' accent='blue'>
          <span>inner</span>
        </ThemeProvider>
      </ThemeProvider>,
    )
    const outer = cssFor(screen.getByText('outer'))
    const inner = cssFor(screen.getByText('inner'))
    expect(inner.scope).not.toBe(outer.scope)
    expect(outer.scope.contains(inner.scope)).toBe(true)
    expect(inner.sheets[0].textContent).not.toBe(outer.sheets[0].textContent)
  })
})
