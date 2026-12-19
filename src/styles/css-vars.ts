import { COLOR_ALIASES, FONT_SIZE_ALIASES, type Theme } from './theme'
import type { DazoShadowStyle } from './style.types'

// The theme as CSS custom properties, for the web components' style sheets.
// The names are public (MIGRATION.md lists them): apps may read them in their
// own CSS, so they only ever get added, never renamed.
//
//   --dz-color-<role>          colors.primary        → --dz-color-primary
//   --dz-space-<step>          space[1.5]            → --dz-space-1-5
//   --dz-spacing-<name>        spacing.md            → --dz-spacing-md
//   --dz-radius-<name>         radius.lg             → --dz-radius-lg
//   --dz-border-width-<name>   borderWidth.thin      → --dz-border-width-thin
//   --dz-font-size-<name>      fontSize.base         → --dz-font-size-base
//   --dz-leading-<name>        leading.base          → --dz-leading-base
//   --dz-font-weight-<name>    fontWeight.bold       → --dz-font-weight-bold
//   --dz-font-family-<name>    fontFamily.regular    → --dz-font-family-regular
//   --dz-line-height-<name>    lineHeight.normal     → --dz-line-height-normal
//   --dz-control-height-<size> controlHeight.md      → --dz-control-height-md
//   --dz-icon-size-<size>      iconSize.md           → --dz-icon-size-md
//   --dz-shadow-<level>        shadow.md             → --dz-shadow-md
//   --dz-duration-<name>       motion.duration.fast  → --dz-duration-fast
//   --dz-easing-<name>         motion.easing.enter   → --dz-easing-enter
//   --dz-skeleton              the placeholder color of <Skeleton> (border, borderStrong in dark mode)
//
// Deprecated names (colors.textPrimary, fontSize.md, …) get no variable: they
// always equal the name that replaced them.

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
// 1.5 → 1-5: a dot can't appear in a custom property name without escaping.
const key = (name: string | number): string => kebab(String(name)).replace('.', '-')
const px = (value: number): string => (value === 0 ? '0' : `${value}px`)

/** A shadow as a CSS box-shadow: its boxShadow on the web, or one built from the iOS shadow* values. */
export const boxShadow = (shadow: DazoShadowStyle): string => {
  if (shadow.boxShadow) return shadow.boxShadow
  const opacity = shadow.shadowOpacity ?? 0
  if (opacity === 0) return 'none'
  const { width = 0, height = 0 } = shadow.shadowOffset ?? {}
  const color = shadow.shadowColor ?? '#000000'
  return `${px(width)} ${px(height)} ${px(shadow.shadowRadius ?? 0)} color-mix(in srgb, ${color} ${Math.round(opacity * 100)}%, transparent)`
}

/** Every token of `theme` as a CSS custom property, in a stable order. */
export const themeToCssVars = (theme: Theme): Record<string, string> => {
  const vars: Record<string, string> = {}
  const add = (prefix: string, values: object, format: (value: never) => string, skip: object = {}) => {
    for (const [name, value] of Object.entries(values)) {
      if (name in skip || value === undefined || value === null) continue
      vars[`--dz-${prefix}-${key(name)}`] = format(value as never)
    }
  }
  const text = (value: string | number) => String(value)

  add('color', theme.colors, text, COLOR_ALIASES)
  add('space', theme.space, px)
  add('spacing', theme.spacing, px)
  add('radius', theme.radius, px)
  add('border-width', theme.borderWidth, px)
  add('font-size', theme.fontSize, px, FONT_SIZE_ALIASES)
  add('leading', theme.leading, px, FONT_SIZE_ALIASES)
  add('font-weight', theme.fontWeight, text)
  add('font-family', theme.fontFamily, text)
  add('line-height', theme.lineHeight, text)
  add('control-height', theme.controlHeight, px)
  add('icon-size', theme.iconSize, px)
  add('shadow', theme.shadow, boxShadow)
  add('duration', theme.motion.duration, (ms: number) => `${ms}ms`)
  add('easing', theme.motion.easing, (points: readonly number[]) => `cubic-bezier(${points.join(', ')})`)
  return vars
}

/** The theme's variables as CSS declarations (`--dz-color-primary:#171717;…`), without a color-scheme. */
export const themeDeclarations = (theme: Theme): string =>
  Object.entries(themeToCssVars(theme))
    .map(([name, value]) => `${name}:${value};`)
    .join('') +
  // In dark mode `border` equals the surfaces it sits on, so placeholders use `borderStrong`.
  `--dz-skeleton:${theme.mode === 'dark' ? theme.colors.borderStrong : theme.colors.border};`

const declarations = (theme: Theme): string => themeDeclarations(theme) + `color-scheme:${theme.mode};`

/**
 * The style sheet of one ThemeProvider: its variables on `[data-dz-theme="<id>"]`,
 * with an id made from the values, so the same theme always gets the same id
 * (on the server and in the browser). With `dark`, the dark values apply while
 * the system is in dark mode, so a server-rendered page has the right colors
 * before any JavaScript runs.
 */
export const themeStyleSheet = (theme: Theme, dark?: Theme): { id: string; css: string } => {
  const light = declarations(theme)
  const night = dark ? declarations(dark) : ''
  const id = hashString(`${light}|${night}`)
  const selector = `[data-dz-theme="${id}"]`
  const css = `${selector}{${light}}` + (dark ? `@media (prefers-color-scheme: dark){${selector}{${night}}}` : '')
  return { id, css }
}

/** A short, stable id for a string (FNV-1a, base 36): the same CSS always gets the same id. */
export const hashString = (value: string): string => {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}
