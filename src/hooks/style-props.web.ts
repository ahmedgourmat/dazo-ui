import type { CSSProperties } from 'react'
import { useTheme } from '../providers'
import { boxShadow } from '../styles/css-vars'
import type { CommonProps } from '../styles/commonStyling.type'
import type { DazoTransform } from '../styles/style.types'
import { colorVar, cssTransform, flex, length } from '../styles/css.web'
import type { Theme } from '../styles/theme'
import { RULES, type Kind } from './style-rules'

export { splitCommonProps } from './style-rules'
export { cssTransform }

const SHADOW_PARTS = new Set(['shadowColor', 'shadowOpacity', 'shadowRadius', 'shadowOffset'])
const UNITLESS = new Set(['flexGrow', 'flexShrink', 'opacity', 'zIndex', 'aspectRatio'])

const TOKEN_VARIABLE: Partial<Record<Kind, string>> = { spacing: 'spacing', radius: 'radius', border: 'border-width' }

/** A token prop's value: its CSS variable for a theme name ('md'), pixels for a number. */
const tokenValue = (kind: Kind, value: unknown, theme: Theme): unknown => {
  if (typeof value !== 'string') return length(value)
  const prefix = TOKEN_VARIABLE[kind]
  if (kind === 'color') return colorVar(value, theme)
  return prefix ? `var(--dz-${prefix}-${value})` : value
}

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
