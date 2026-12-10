import { describe, expect, it } from 'vitest'
import { mergeTheme } from '../providers/Theme/mergeTheme'
import { lightTheme } from '../styles/theme'
import { cssStyleProps, cssTransform, splitCommonProps } from './style-props'

const css = (props: Parameters<typeof cssStyleProps>[0]) => cssStyleProps(props, lightTheme)

describe('cssStyleProps (web)', () => {
  it('returns nothing for no style props, and ignores the others', () => {
    expect(css({})).toEqual({})
    expect(css({ children: 'hi', scrollable: true, style: { padding: 3 } })).toEqual({})
  })

  it('turns tokens into the theme variables and numbers into pixels', () => {
    expect(css({ padding: 'md', margin: 7, gap: 'xs', borderRadius: 'lg', borderWidth: 'thin', borderTopWidth: 0 })).toEqual({
      padding: 'var(--dz-spacing-md)',
      margin: '7px',
      gap: 'var(--dz-spacing-xs)',
      borderRadius: 'var(--dz-radius-lg)',
      borderWidth: 'var(--dz-border-width-thin)',
      borderTopWidth: 0,
    })
  })

  it('expands horizontal and vertical shorthands, and a single side wins', () => {
    expect(css({ paddingHorizontal: 'lg', paddingLeft: 2, marginVertical: 'xl' })).toEqual({
      paddingLeft: '2px',
      paddingRight: 'var(--dz-spacing-lg)',
      marginTop: 'var(--dz-spacing-xl)',
      marginBottom: 'var(--dz-spacing-xl)',
    })
  })

  it('names theme colors by variable, including colors the app added, and keeps other colors', () => {
    const theme = mergeTheme(lightTheme, { colors: { brand: '#ff6600' } as never })
    expect(cssStyleProps({ backgroundColor: 'surfaceMuted', borderColor: 'brand', borderTopColor: '#123456' }, theme)).toEqual({
      backgroundColor: 'var(--dz-color-surface-muted)',
      borderColor: 'var(--dz-color-brand)',
      borderTopColor: '#123456',
    })
  })

  it('keeps sizes as given, and unitless values without px', () => {
    expect(css({ width: 120, height: '50%', minWidth: 'auto', opacity: 0.5, zIndex: 2, aspectRatio: 1.5, flexGrow: 1 })).toEqual({
      width: '120px',
      height: '50%',
      minWidth: 'auto',
      opacity: 0.5,
      zIndex: 2,
      aspectRatio: 1.5,
      flexGrow: 1,
    })
  })

  it('reads flex the way React Native does', () => {
    expect(css({ flex: 1 })).toEqual({ flexGrow: 1, flexShrink: 1, flexBasis: '0%' })
    expect(css({ flex: 0 })).toEqual({ flexGrow: 0, flexShrink: 0, flexBasis: 'auto' })
    expect(css({ flex: -1 })).toEqual({ flexGrow: 0, flexShrink: 1, flexBasis: 'auto' })
  })

  it('uses the shadow level variable; opacity and the other shadow props replace it, elevation is Android only', () => {
    expect(css({ shadow: 'md', elevation: 4 })).toEqual({ boxShadow: 'var(--dz-shadow-md)' })
    expect(css({ shadow: 'md', shadowColor: '#ff0000' })).toEqual({ boxShadow: 'var(--dz-shadow-md)' })
    expect(css({ shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } })).toEqual({
      boxShadow: '0 4px 8px color-mix(in srgb, #000000 20%, transparent)',
    })
  })

  it('writes transforms as CSS', () => {
    expect(css({ transform: [{ translateY: 4 }, { translateX: '50%' }, { rotate: '45deg' }, { scale: 2 }] })).toEqual({
      transform: 'translateY(4px) translateX(50%) rotate(45deg) scale(2)',
    })
    expect(cssTransform([])).toBe('')
  })
})

describe('splitCommonProps', () => {
  it('separates style props from the rest, the same as on iOS and Android', () => {
    expect(splitCommonProps({ padding: 'md', width: 3, testID: 'x', onPress: undefined })).toEqual([
      { padding: 'md', width: 3 },
      { testID: 'x', onPress: undefined },
    ])
  })
})
