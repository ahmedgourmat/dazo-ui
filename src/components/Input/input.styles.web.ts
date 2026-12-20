import { BOX, FOCUS_RING } from '../../styles/css.web'

// [horizontal padding step, font size step] for each height (32 / 40 / 48 / 56).
// 16px text from md up: smaller text in a focused field makes iOS Safari zoom in.
const SIZES = { sm: ['3', 'sm'], md: ['3', 'base'], lg: ['4', 'base'], xl: ['4', 'lg'] } as const

const size = (name: keyof typeof SIZES): string =>
  `:where(.dz-field[data-size="${name}"]){min-height:var(--dz-control-height-${name});padding-left:var(--dz-space-${SIZES[name][0]});padding-right:var(--dz-space-${SIZES[name][0]})}` +
  `:where(.dz-field[data-size="${name}"] .dz-field-text){font-size:var(--dz-font-size-${SIZES[name][1]})}`

// The box around Input's and Textarea's text. Every variant has a 1px border
// (transparent where it isn't shown), so fields of different variants line up.
// The edge uses `input`, which has 3:1 contrast, or `danger` when invalid.
export const FIELD_CSS: string =
  `:where(.dz-field){${BOX}align-items:center;flex-direction:row;border-radius:var(--dz-radius-md);border-width:var(--dz-border-width-thin);` +
  'background-color:transparent;border-color:var(--dz-color-input);cursor:text;--dz-edge:var(--dz-color-input)}' +
  ':where(.dz-field[aria-invalid="true"],.dz-field[data-invalid]){--dz-edge:var(--dz-color-danger)}' +
  ':where(.dz-field[data-variant="outline"]){border-color:var(--dz-edge)}' +
  ':where(.dz-field[data-variant="solid"]){background-color:var(--dz-color-secondary);border-color:transparent;border-bottom-color:var(--dz-edge)}' +
  ':where(.dz-field[data-variant="ghost"]){border-color:transparent}:where(.dz-field[data-variant="ghost"][data-invalid]){border-color:var(--dz-color-danger)}' +
  ':where(.dz-field[data-disabled]){opacity:.5}' +
  // A 2px ring around the whole field while it has focus, for every variant:
  // unlike a thicker border it doesn't move the layout. Text fields show it
  // after a click as well, as browsers do, since typing goes there.
  `:where(.dz-field:focus-within){${FOCUS_RING}}` +
  size('sm') + size('md') + size('lg') + size('xl') +
  // The text box fills the field, so a click anywhere in it reaches the text.
  // No outline of its own: the field draws the ring around all of it.
  ':where(.dz-field-text){align-self:stretch;background:transparent;border:0;box-sizing:border-box;color:var(--dz-color-foreground);' +
  'flex:1 1 0%;font-family:var(--dz-font-family-regular);margin:0;min-width:0;outline-style:none;padding:0}' +
  ':where(.dz-field-text)::placeholder{color:var(--dz-placeholder,var(--dz-color-foreground-muted));opacity:1}' +
  `:where(.dz-field-icon){${BOX}align-items:center;justify-content:center}` +
  ':where(.dz-field-icon[data-side="left"]){margin-right:8px}:where(.dz-field-icon[data-side="right"]){margin-left:8px}'
