import { describe, expect, it } from 'vitest'
import { mergeTheme } from '../providers/Theme/mergeTheme'
import { hashString, themeStyleSheet, themeToCssVars } from './css-vars'
import { darkTheme, lightTheme } from './theme'

describe('themeToCssVars', () => {
  const vars = themeToCssVars(lightTheme)

  it('names every token with the --dz- prefix', () => {
    expect(vars['--dz-color-primary']).toBe(lightTheme.colors.primary)
    expect(vars['--dz-color-foreground-muted']).toBe(lightTheme.colors.foregroundMuted)
    expect(vars['--dz-space-4']).toBe('16px')
    expect(vars['--dz-space-1-5']).toBe('6px')
    expect(vars['--dz-spacing-md']).toBe('16px')
    expect(vars['--dz-radius-md']).toBe('8px')
    expect(vars['--dz-radius-2xl']).toBe('20px')
    expect(vars['--dz-border-width-thin']).toBe('1px')
    expect(vars['--dz-font-size-base']).toBe('16px')
    expect(vars['--dz-leading-base']).toBe('24px')
    expect(vars['--dz-font-weight-bold']).toBe('700')
    expect(vars['--dz-line-height-normal']).toBe('1.6')
    expect(vars['--dz-control-height-md']).toBe('40px')
    expect(vars['--dz-icon-size-md']).toBe('20px')
    expect(vars['--dz-duration-fast']).toBe('100ms')
    expect(vars['--dz-easing-standard']).toBe('cubic-bezier(0.2, 0, 0, 1)')
  })

  it('writes zero without a unit', () => {
    expect(vars['--dz-space-0']).toBe('0')
  })

  it('leaves out the deprecated names, which always equal the new ones', () => {
    expect(vars['--dz-color-text-primary']).toBeUndefined()
    expect(vars['--dz-font-size-md']).toBeUndefined()
  })

  it('takes theme overrides and colors added by the app', () => {
    const theme = mergeTheme(lightTheme, { spacing: { md: 20 }, colors: { brand: '#ff6600' } as never })
    const custom = themeToCssVars(theme)
    expect(custom['--dz-spacing-md']).toBe('20px')
    expect(custom['--dz-color-brand']).toBe('#ff6600')
  })

  it('builds a box shadow from iOS shadow values when a theme sets only those', () => {
    const theme = mergeTheme(lightTheme, {
      shadow: { md: { boxShadow: undefined, shadowColor: '#000000', shadowOpacity: 0.5, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } } },
    })
    // undefined doesn't erase a value in mergeTheme, so drop boxShadow first.
    const md = { ...theme.shadow.md }
    delete md.boxShadow
    const custom = themeToCssVars({ ...theme, shadow: { ...theme.shadow, md } })
    expect(custom['--dz-shadow-md']).toBe('0 2px 4px color-mix(in srgb, #000000 50%, transparent)')
  })
})

describe('themeStyleSheet', () => {
  it('scopes the variables to the provider and sets color-scheme', () => {
    const { id, css } = themeStyleSheet(lightTheme)
    expect(css.startsWith(`[data-dz-theme="${id}"]{`)).toBe(true)
    expect(css).toContain(`--dz-color-background:${lightTheme.colors.background};`)
    expect(css).toContain('color-scheme:light;')
    expect(css).not.toContain('@media')
  })

  it('adds the dark values for the system dark mode', () => {
    const { id, css } = themeStyleSheet(lightTheme, darkTheme)
    expect(css).toContain(`@media (prefers-color-scheme: dark){[data-dz-theme="${id}"]{--dz-color-background:${darkTheme.colors.background};`)
    expect(css).toContain('color-scheme:dark;')
  })

  it('gives the same values the same id, and different values another', () => {
    expect(themeStyleSheet(lightTheme).id).toBe(themeStyleSheet(lightTheme).id)
    expect(themeStyleSheet(lightTheme).id).not.toBe(themeStyleSheet(darkTheme).id)
    expect(themeStyleSheet(lightTheme).id).not.toBe(themeStyleSheet(lightTheme, darkTheme).id)
  })
})

describe('hashString', () => {
  it('is short and stable', () => {
    expect(hashString('dazo')).toBe(hashString('dazo'))
    expect(hashString('dazo')).not.toBe(hashString('dazO'))
    expect(hashString('dazo')).toMatch(/^[0-9a-z]{1,7}$/)
  })
})
