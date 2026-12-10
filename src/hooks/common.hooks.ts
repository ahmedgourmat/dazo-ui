import { StyleSheet, type ViewStyle } from 'react-native'
import { useTheme } from '../providers'
import type { CommonProps } from '../styles/commonStyling.type'
import { RULES, type Kind } from './style-rules'
import type { Theme, ThemeColors } from '../styles/theme'
import type { ShadowKey } from '../styles/shadow'
import type { BorderWidthKey, RadiusKey, SpacingKey } from '../styles/tokens'

const resolve = (kind: Kind, value: unknown, theme: Theme): unknown => {
    if (typeof value !== 'string') return value
    if (kind === 'spacing') return theme.spacing[value as SpacingKey]
    if (kind === 'radius') return theme.radius[value as RadiusKey]
    if (kind === 'border') return theme.borderWidth[value as BorderWidthKey]
    if (kind === 'shadow') return theme.shadow[value as ShadowKey]
    // A theme color name becomes that color; anything else (hex, 'transparent') is kept.
    if (kind === 'color' && Object.prototype.hasOwnProperty.call(theme.colors, value)) {
        return theme.colors[value as keyof ThemeColors] || value
    }
    return value
}

/** Turns the style props of a component into a React Native style, using the theme's tokens. */
const buildCommonStyles = (props: CommonProps, theme: Theme): ViewStyle => {
    const style: Record<string, unknown> = {}
    for (const [name, kind, targets] of RULES) {
        const value = props[name]
        const skip = kind === 'color' || kind === 'truthy' || kind === 'shadow' ? !value : value === undefined
        if (skip) continue
        const resolved = resolve(kind, value, theme)
        if (kind === 'shadow') {
            Object.assign(style, resolved)
            continue
        }
        for (const target of targets ?? [name]) style[target] = resolved
    }
    return style as ViewStyle
}

// Styles are built once per theme and per combination of style props, then
// shared by every component that uses the same combination. A theme switch
// starts a new cache; the old theme's entries are freed with the theme (WeakMap).
const EMPTY_STYLE: ViewStyle = Object.freeze({})
// Safety valve for props that change continuously (e.g. a width animated through
// state): past this many combinations in one theme, the cache starts over.
const MAX_CACHED_PER_THEME = 1000
const cache = new WeakMap<Theme, Map<string, ViewStyle>>()

/** Like useCommonStyles, for callers that already have the theme. Returns the same object for the same props and theme. */
export const resolveCommonStyles = (props: CommonProps, theme: Theme): ViewStyle => {
    let key = ''
    for (const [name] of RULES) {
        const value = props[name]
        // JSON keeps 10 and '10' apart and covers shadowOffset / transform objects.
        if (value !== undefined) key += `${name}=${JSON.stringify(value)};`
    }
    if (key === '') return EMPTY_STYLE

    let themeCache = cache.get(theme)
    if (!themeCache) {
        themeCache = new Map()
        cache.set(theme, themeCache)
    }

    let style = themeCache.get(key)
    if (!style) {
        if (themeCache.size >= MAX_CACHED_PER_THEME) themeCache.clear()
        // StyleSheet.create returns the same plain object; react-native-web also
        // compiles it to reusable CSS classes instead of inline styles.
        style = StyleSheet.create({ style: buildCommonStyles(props, theme) }).style
        themeCache.set(key, style)
    }
    return style
}

export { splitCommonProps } from './style-rules'

/** Resolves a component's style props (padding="md", backgroundColor="primary", …) against the current theme. */
export const useCommonStyles = (props: CommonProps): ViewStyle => resolveCommonStyles(props, useTheme())
