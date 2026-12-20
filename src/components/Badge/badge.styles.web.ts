import { BOX, TEXT } from '../../styles/css.web'

const TONES = ['danger', 'success', 'warning', 'info'] as const

// Solid badges put the tone's foreground color on the tone; subtle and
// outline ones keep the text neutral and show the tone as a dot.
const tone = (name: string, color: string, foreground: string): string =>
  `:where(.dz-badge[data-variant="solid"][data-tone="${name}"]){background-color:${color};border-color:${color};color:${foreground}}` +
  `:where(.dz-badge[data-tone="${name}"]>.dz-badge-dot){background-color:${color}}`

export const BADGE_CSS: string =
  `:where(.dz-badge){${BOX}align-items:center;align-self:flex-start;flex-direction:row;gap:var(--dz-space-1-5);` +
  'border-radius:var(--dz-radius-full);border-width:var(--dz-border-width-thin);color:var(--dz-color-foreground);' +
  'min-height:24px;padding:0 var(--dz-space-2)}' +
  ':where(.dz-badge[data-size="sm"]){min-height:20px;padding:0 var(--dz-space-1-5)}' +
  tone('neutral', 'var(--dz-color-primary)', 'var(--dz-color-primary-foreground)') +
  TONES.map((name) => tone(name, `var(--dz-color-${name})`, `var(--dz-color-${name}-foreground)`)).join('') +
  ':where(.dz-badge[data-variant="subtle"]){background-color:var(--dz-color-secondary);border-color:var(--dz-color-secondary)}' +
  ':where(.dz-badge[data-variant="outline"]){background-color:transparent;border-color:var(--dz-color-border-strong)}' +
  `:where(.dz-badge-dot){${BOX}border-radius:3px;height:6px;width:6px}` +
  `:where(.dz-badge-icon){${BOX}}` +
  `:where(.dz-badge-label){${TEXT}color:inherit;font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium);` +
  'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm);max-width:100%;overflow:hidden;overflow-wrap:normal;' +
  'text-overflow:ellipsis;white-space:nowrap}' +
  ':where(.dz-badge[data-size="sm"] .dz-badge-label){font-size:var(--dz-font-size-xs);line-height:var(--dz-leading-xs)}'
