import type { CSSProperties, JSX } from 'react'
import { boxShadow, themeDeclarations } from './css-vars'
import type { DazoShadowStyle, DazoTransform } from './style.types'
import { COLOR_ALIASES, FONT_SIZE_ALIASES, lightTheme, type Theme } from './theme'

// What every web component draws with: plain DOM elements, classes from one
// static style sheet per component, and inline styles for what changes per use.

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
const has = (object: object, key: string): boolean => Object.prototype.hasOwnProperty.call(object, key)

/** A theme color name ('foregroundMuted', or an old name like 'textPrimary') as its variable; any other color as it is. */
export const colorVar = (color: string, theme: Theme): string => {
  if (!has(theme.colors, color)) return color
  const role = has(COLOR_ALIASES, color) ? COLOR_ALIASES[color as keyof typeof COLOR_ALIASES] : color
  return `var(--dz-color-${kebab(role)})`
}

/** A step of the type scale ('base', or an old name like 'md') as the name its variables use. */
export const sizeStep = (size: string): string =>
  has(FONT_SIZE_ALIASES, size) ? FONT_SIZE_ALIASES[size as keyof typeof FONT_SIZE_ALIASES] : size

/** Joins class names, skipping empty ones. */
export const cx = (...names: Array<string | false | null | undefined>): string | undefined =>
  names.filter(Boolean).join(' ') || undefined

/**
 * A style sheet, sent once however many components render it. React 19 moves
 * it into <head>, also when rendering on the server, so nothing flashes unstyled.
 */
export const Css = ({ id, css }: { id: string; css: string }): JSX.Element => (
  <style href={id} precedence='dazo'>
    {css}
  </style>
)

// The defaults React Native gives every View and Text, so web components lay
// out as they do on iOS and Android: flex columns, no margins, solid borders.
// Component rules start with them instead of sharing a class, so the order of
// the style sheets in <head> never matters.
export const BOX: string =
  'align-items:stretch;border:0 solid;box-sizing:border-box;display:flex;flex-basis:auto;flex-direction:column;' +
  'flex-shrink:0;list-style:none;margin:0;min-height:0;min-width:0;padding:0;position:relative;text-decoration:none;'

/** BOX for a <button>: no browser background, font or color of its own. */
export const BUTTON: string = BOX + 'background:none;color:inherit;cursor:pointer;font:inherit;text-align:inherit;-webkit-tap-highlight-color:transparent;'

// React Native's Text on the web: 14px in the system font, black, unless the
// component sets its own (most do, from the theme).
const SYSTEM_FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif'

export const TEXT: string =
  `color:black;font:14px ${SYSTEM_FONT};` +
  'border:0 solid;box-sizing:border-box;display:inline;margin:0;padding:0;text-align:start;white-space:pre-wrap;overflow-wrap:break-word;'

/** The keyboard focus ring: 2px in the theme's `ring` color, 2px outside the element. */
export const FOCUS_RING: string = 'outline:2px solid var(--dz-color-ring);outline-offset:2px;'

let baseCss: string | undefined
const base = (): string =>
  (baseCss ??=
    // Without a ThemeProvider, components use the light theme, as useTheme() does.
    `:where(:root){${themeDeclarations(lightTheme)}}` +
    `:where(.dz-box){${BOX}}:where(.dz-text){${TEXT}}` +
    '@keyframes dz-spin{to{transform:rotate(360deg)}}' +
    '@keyframes dz-pulse{50%{opacity:.5}}')

/** The resets and keyframes every web component uses. Render it next to the component's own sheet. */
export const BaseCss = (): JSX.Element => <Css id='dz-base' css={base()} />

// Numbers are pixels, as on iOS and Android, except for these.
const UNITLESS = new Set(['flexGrow', 'flexShrink', 'opacity', 'zIndex', 'aspectRatio', 'fontWeight'])

export const length = (value: unknown): unknown => (typeof value === 'number' ? (value === 0 ? 0 : `${value}px`) : value)

/** React Native's flex: a positive number grows and shrinks from zero, 0 keeps the size, -1 only shrinks. */
export const flex = (value: number): CSSProperties =>
  value > 0 ? { flexGrow: value, flexShrink: 1, flexBasis: '0%' }
    : value === 0 ? { flexGrow: 0, flexShrink: 0, flexBasis: 'auto' }
      : { flexGrow: 0, flexShrink: 1, flexBasis: 'auto' }

/** React Native's transform list as a CSS transform: [{ translateY: 4 }] → 'translateY(4px)'. */
export const cssTransform = (transform: DazoTransform): string =>
  transform
    .map((item) => {
      const [name, value] = Object.entries(item)[0] as [string, number | string]
      return `${name}(${name.startsWith('translate') ? length(value) : value})`
    })
    .join(' ')

// A shorthand fills the sides the style doesn't set itself, as in React Native,
// whatever order the keys come in.
const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const
const EXPAND: Record<string, readonly string[]> = {}
for (const box of ['padding', 'margin']) {
  EXPAND[box] = SIDES.map((side) => `${box}${side}`)
  EXPAND[`${box}Vertical`] = [`${box}Top`, `${box}Bottom`]
  EXPAND[`${box}Horizontal`] = [`${box}Left`, `${box}Right`]
}
for (const part of ['Width', 'Color']) EXPAND[`border${part}`] = SIDES.map((side) => `border${side}${part}`)
EXPAND.borderRadius = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']
// The broader the shorthand, the earlier it applies.
const ORDER = (name: string): number => (name in EXPAND ? (name.endsWith('Vertical') || name.endsWith('Horizontal') ? 1 : 0) : 2)

// iOS and Android only.
const IGNORED = new Set(['elevation', 'includeFontPadding', 'textAlignVertical', 'resizeMode', 'tintColor', 'overlayColor', 'animationKeyframes'])
const SHADOW = new Set(['shadowColor', 'shadowOpacity', 'shadowRadius', 'shadowOffset'])

/** A React Native style: an object, or nested arrays of them. */
export type StyleInput = object | false | null | undefined | '' | 0 | readonly StyleInput[]

const flatten = (style: StyleInput, into: Record<string, unknown>): void => {
  if (!style) return
  if (Array.isArray(style)) {
    for (const item of style as readonly StyleInput[]) flatten(item, into)
    return
  }
  Object.assign(into, style)
}

/**
 * A `style` prop written for React Native (an object, or nested arrays of
 * them) as inline CSS: paddingHorizontal, transform lists, shadow* values and
 * line heights in pixels all become their CSS forms.
 */
export const toCss = (style: StyleInput): CSSProperties | undefined => {
  if (!style) return undefined
  const flat: Record<string, unknown> = {}
  flatten(style, flat)
  const css: Record<string, unknown> = {}
  const shadow: Record<string, unknown> = {}
  const names = Object.keys(flat).sort((a, b) => ORDER(a) - ORDER(b))
  for (const name of names) {
    const value = flat[name]
    if (value === undefined || value === null || IGNORED.has(name)) continue
    if (name in EXPAND) {
      for (const side of EXPAND[name]!) css[side] = value
    } else if (SHADOW.has(name)) {
      shadow[name] = value
    } else if (name === 'flex' && typeof value === 'number') {
      Object.assign(css, flex(value))
    } else if (name === 'transform' && Array.isArray(value)) {
      css.transform = cssTransform(value)
    } else if (name === 'lineHeight' || name === 'letterSpacing') {
      css[name] = length(value)
    } else if (name === 'fontVariant' && Array.isArray(value)) {
      css.fontVariant = value.join(' ')
    } else {
      css[name] = typeof value === 'number' && !UNITLESS.has(name) && name !== 'flex' ? length(value) : value
    }
  }
  if (Object.keys(shadow).length > 0 && css.boxShadow === undefined) css.boxShadow = boxShadow(shadow as DazoShadowStyle)
  return css as CSSProperties
}

/** Inline styles merged in order, later ones winning; undefined when there are none. */
export const mergeCss = (...styles: Array<CSSProperties | false | null | undefined>): CSSProperties | undefined => {
  const merged = Object.assign({}, ...styles.filter(Boolean)) as CSSProperties
  return Object.keys(merged).length > 0 ? merged : undefined
}
