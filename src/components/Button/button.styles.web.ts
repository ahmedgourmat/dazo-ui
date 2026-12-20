import { BUTTON, FOCUS_RING } from '../../styles/css.web'

// [vertical padding, horizontal padding] as steps of the space scale, and the
// font size step; heights come from the control heights (32 / 40 / 48 / 56).
const SIZES = { sm: ['1-5', '3', 'sm'], md: ['2', '4', 'base'], lg: ['2', '5', 'lg'], xl: ['3', '6', 'lg'] } as const

const size = (name: keyof typeof SIZES): string => {
  const [y, x, font] = SIZES[name]
  return (
    `:where(.dz-button[data-size="${name}"]){min-height:var(--dz-control-height-${name});padding:var(--dz-space-${y}) var(--dz-space-${x})}` +
    // The label line is 1.15 × its size, so one line fits inside the minimum height with the padding.
    `:where(.dz-button[data-size="${name}"] .dz-button-label){font-size:var(--dz-font-size-${font});line-height:calc(var(--dz-font-size-${font}) * 1.15)}`
  )
}

// [background and border, text] for each variant.
const variant = (name: string, background: string, color: string, border = background): string =>
  `:where(.dz-button[data-variant="${name}"]){background-color:${background};border-color:${border};color:${color}}`

export const BUTTON_CSS: string =
  // Every variant has the same 1px border, so they line up when side by side.
  `:where(.dz-button){${BUTTON}align-items:center;align-self:flex-start;flex-direction:row;justify-content:center;` +
  'border-radius:var(--dz-radius-md);border-width:var(--dz-border-width-thin)}' +
  variant('solid', 'var(--dz-color-primary)', 'var(--dz-color-primary-foreground)') +
  variant('secondary', 'var(--dz-color-secondary)', 'var(--dz-color-secondary-foreground)') +
  variant('outline', 'transparent', 'var(--dz-color-foreground)', 'var(--dz-color-border-strong)') +
  variant('ghost', 'transparent', 'var(--dz-color-foreground)') +
  size('sm') + size('md') + size('lg') + size('xl') +
  ':where(.dz-button[data-full-width]){align-self:stretch}' +
  // Solid and secondary buttons lighten a little on hover; the quieter ones get
  // the secondary surface. Only with a mouse: touch screens have no hover.
  '@media (hover:hover){:where(.dz-button:enabled:hover){opacity:.9}' +
  ':where(.dz-button[data-variant="outline"]:enabled:hover,.dz-button[data-variant="ghost"]:enabled:hover){background-color:var(--dz-color-secondary);opacity:1}}' +
  ':where(.dz-button:enabled:active){opacity:.8}' +
  ':where(.dz-button[data-disabled]){cursor:default;opacity:.5}' +
  `:where(.dz-button:focus-visible){${FOCUS_RING}}` +
  ':where(.dz-button-content){align-items:center;display:flex;flex-direction:row}' +
  ':where(.dz-button-busy){align-items:center;display:flex;inset:0;justify-content:center;position:absolute}' +
  ':where(.dz-button-icon){display:flex;flex-direction:column}' +
  ':where(.dz-button-icon[data-side="left"]){margin-right:8px}:where(.dz-button-icon[data-side="right"]){margin-left:8px}' +
  ':where(.dz-button-label){color:inherit;font-family:var(--dz-font-family-semibold);font-weight:var(--dz-font-weight-semibold)}'
