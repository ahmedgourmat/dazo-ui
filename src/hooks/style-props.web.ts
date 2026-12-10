import type { CSSProperties } from 'react'
import { useTheme } from '../providers'
import { boxShadow } from '../styles/css-vars'
import type { CommonProps } from '../styles/commonStyling.type'
import type { DazoTransform } from '../styles/style.types'
import type { Theme } from '../styles/theme'
import { RULES, type Kind } from './style-rules'

export { splitCommonProps } from './style-rules'

// Numbers are pixels, as on iOS and Android, except for these.
const UNITLESS = new Set(['flexGrow', 'flexShrink', 'opacity', 'zIndex', 'aspectRatio'])
const SHADOW_PARTS = new Set(['shadowColor', 'shadowOpacity', 'shadowRadius', 'shadowOffset'])

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
const length = (value: unknown): unknown => (typeof value === 'number' ? (value === 0 ? 0 : `${value}px`) : value)

const TOKEN_VARIABLE: Partial<Record<Kind, string>> = { spacing: 'spacing', radius: 'radius', border: 'border-width' }

/** A token prop's value: its CSS variable for a theme name ('md'), pixels for a number. */
const tokenValue = (kind: Kind, value: unknown, theme: Theme): unknown => {
  if (typeof value !== 'string') return length(value)
  const prefix = TOKEN_VARIABLE[kind]
  if (kind === 'color') return Object.prototype.hasOwnProperty.call(theme.colors, value) ? `var(--dz-color-${kebab(value)})` : value
  return prefix ? `var(--dz-${prefix}-${value})` : value
}

/** React Native's flex: a positive number grows and shrinks from zero, 0 keeps the size, -1 only shrinks. */
const flex = (value: number): CSSProperties =>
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

/** Turns the style props of a component into inline CSS that reads the theme's variables. */
export const cssStyleProps = (props: CommonProps, theme: Theme): CSSProperties => {
  const style: Record<string, unknown> = {}
  const shadowParts: Record<string, unknown> = {}
  for (const [name, kind, targets] of RULES) {
    const value = props[name]
    const skip = kind === 'color' || kind === 'truthy' || kind === 'shadow' ? !value : value === undefined
    if (skip) continue
    if (kind === 'shadow') {
      style.boxShadow = `var(--dz-shadow-${value as string})`
    } else if (SHADOW_PARTS.has(name)) {
      shadowParts[name] = value
    } else if (name === 'elevation') {
      // Android only.
    } else if (name === 'flex') {
      Object.assign(style, flex(value as number))
    } else if (name === 'transform') {
      style.transform = cssTransform(value as DazoTransform)
    } else {
      const resolved = kind === 'value' || kind === 'truthy'
        ? (UNITLESS.has(name) ? value : length(value))
        : tokenValue(kind, value, theme)
      for (const target of targets ?? [name]) style[target] = resolved
    }
  }
  // shadowColor, shadowOpacity, … make the shadow, as on iOS. Without an
  // opacity they can't be drawn on their own, so a `shadow` level stays.
  if (Object.keys(shadowParts).length > 0 && (shadowParts.shadowOpacity !== undefined || !props.shadow)) {
    style.boxShadow = boxShadow(shadowParts)
  }
  return style as CSSProperties
}

/** Resolves a component's style props (padding="md", backgroundColor="primary", …) to inline CSS. */
export const useStyleProps = (props: CommonProps): CSSProperties => cssStyleProps(props, useTheme())
