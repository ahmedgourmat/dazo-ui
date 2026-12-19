import type { CommonProps } from '../styles/commonStyling.type'

// The style props every component accepts (padding="md", backgroundColor="primary",
// width={120}, …) and how each becomes a style. Both platforms read this table:
// common.hooks.native.ts turns the props into a React Native style, style-props.web.ts
// into CSS. So iOS, Android and the web accept exactly the same props.

export type StyleKey = Exclude<keyof CommonProps, 'children' | 'scrollable' | 'style' | 'className'>

/**
 * How a style prop becomes a style. A token becomes the theme's value on iOS
 * and Android, and its CSS variable on the web (var(--dz-spacing-md)).
 *   spacing  token ('md') → theme.spacing, numbers kept   (skipped when undefined)
 *   radius   token ('lg') → theme.radius, numbers kept    (skipped when undefined)
 *   border   token ('thin') → theme.borderWidth, numbers kept (skipped when undefined)
 *   shadow   token ('md') → the theme's shadow level      (skipped when empty)
 *   color    theme color name → theme.colors, others kept (skipped when empty)
 *   value    copied as is                                 (skipped when undefined)
 *   truthy   copied as is                                 (skipped when empty)
 */
export type Kind = 'spacing' | 'radius' | 'border' | 'shadow' | 'color' | 'value' | 'truthy'
export type Rule = readonly [name: StyleKey, kind: Kind, targets?: readonly string[]]

/**
 * Every style prop, in the order it is applied. Later rules win, so a single
 * side (paddingLeft) overrides its shorthand (paddingHorizontal). The optional
 * third item lists the style keys a prop writes to, when they differ from its name.
 */
const RULES_IN_ORDER = [
    ['padding', 'spacing'],
    ['paddingHorizontal', 'spacing', ['paddingLeft', 'paddingRight']],
    ['paddingVertical', 'spacing', ['paddingTop', 'paddingBottom']],
    ['paddingTop', 'spacing'],
    ['paddingBottom', 'spacing'],
    ['paddingLeft', 'spacing'],
    ['paddingRight', 'spacing'],
    ['margin', 'spacing'],
    ['marginHorizontal', 'spacing', ['marginLeft', 'marginRight']],
    ['marginVertical', 'spacing', ['marginTop', 'marginBottom']],
    ['marginTop', 'spacing'],
    ['marginBottom', 'spacing'],
    ['marginLeft', 'spacing'],
    ['marginRight', 'spacing'],
    ['gap', 'spacing'],
    ['rowGap', 'spacing'],
    ['columnGap', 'spacing'],
    ['position', 'truthy'],
    ['top', 'value'],
    ['bottom', 'value'],
    ['left', 'value'],
    ['right', 'value'],
    ['zIndex', 'value'],
    ['width', 'value'],
    ['height', 'value'],
    ['aspectRatio', 'value'],
    ['minWidth', 'value'],
    ['maxWidth', 'value'],
    ['minHeight', 'value'],
    ['maxHeight', 'value'],
    ['flex', 'value'],
    ['display', 'truthy'],
    ['flexDirection', 'truthy'],
    ['flexWrap', 'truthy'],
    ['flexGrow', 'value'],
    ['flexShrink', 'value'],
    ['flexBasis', 'value'],
    ['alignItems', 'truthy'],
    ['justifyContent', 'truthy'],
    ['alignSelf', 'truthy'],
    ['alignContent', 'truthy'],
    ['backgroundColor', 'color'],
    ['opacity', 'value'],
    ['overflow', 'truthy'],
    // Before the shadow* props, so each of those can override part of it.
    ['shadow', 'shadow'],
    ['elevation', 'value'],
    ['shadowColor', 'truthy'],
    ['shadowOpacity', 'value'],
    ['shadowRadius', 'value'],
    ['shadowOffset', 'truthy'],
    ['borderRadius', 'radius'],
    ['borderTopLeftRadius', 'radius'],
    ['borderTopRightRadius', 'radius'],
    ['borderBottomLeftRadius', 'radius'],
    ['borderBottomRightRadius', 'radius'],
    ['borderStyle', 'truthy'],
    ['borderWidth', 'border'],
    ['borderTopWidth', 'border'],
    ['borderBottomWidth', 'border'],
    ['borderLeftWidth', 'border'],
    ['borderRightWidth', 'border'],
    ['borderColor', 'color'],
    ['borderTopColor', 'color'],
    ['borderBottomColor', 'color'],
    ['borderLeftColor', 'color'],
    ['borderRightColor', 'color'],
    ['transform', 'value'],
] as const satisfies readonly Rule[]

// Fails the build if a style prop is added to CommonProps without a rule above.
type UnlistedStyleKey = Exclude<StyleKey, (typeof RULES_IN_ORDER)[number][0]>
const allStyleKeysListed: [UnlistedStyleKey] extends [never] ? true : UnlistedStyleKey = true
void allStyleKeysListed

/** Every style prop, in the order it is applied. */
export const RULES: readonly Rule[] = RULES_IN_ORDER

const STYLE_PROP_NAMES: ReadonlySet<string> = new Set(RULES.map(([name]) => name))

/**
 * Splits props into the style props above (padding, width, backgroundColor, …)
 * and everything else, so a component can forward only the rest to a native
 * component. React Native treats unknown props whose names match style keys as
 * styles on that component, so `padding="md"` would reach it as the string 'md'.
 */
export const splitCommonProps = <P extends object>(
    props: P,
): [styleProps: Pick<P, Extract<keyof P, StyleKey>>, rest: Omit<P, StyleKey>] => {
    const styleProps: Record<string, unknown> = {}
    const rest: Record<string, unknown> = {}
    for (const [name, value] of Object.entries(props)) {
        if (STYLE_PROP_NAMES.has(name)) styleProps[name] = value
        else rest[name] = value
    }
    return [styleProps as Pick<P, Extract<keyof P, StyleKey>>, rest as Omit<P, StyleKey>]
}
