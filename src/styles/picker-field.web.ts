import { BOX, BUTTON, FOCUS_RING, TEXT } from './css.web'

const VALUE = { sm: 'sm', md: 'base', lg: 'base', xl: 'lg' } as const

const size = (name: keyof typeof VALUE): string =>
  `:where(.dz-picker[data-size="${name}"]){min-height:var(--dz-control-height-${name})}` +
  `:where(.dz-picker[data-size="${name}"] .dz-picker-value){font-size:var(--dz-font-size-${VALUE[name]});line-height:var(--dz-leading-${VALUE[name]})}`

/**
 * The box of the fields that open something when pressed (Select, FileInput,
 * DatePicker): the same edge, height, radius and text sizes as Input. Hover
 * and keyboard focus on the button inside show on the whole box, so they
 * follow its rounded edge.
 */
export const PICKER_FIELD_CSS: string =
  `:where(.dz-picker){${BOX}align-items:stretch;background-color:var(--dz-color-surface);border-color:var(--dz-color-input);` +
  'border-radius:var(--dz-radius-md);border-width:var(--dz-border-width-thin);flex-direction:row;overflow:hidden}' +
  ':where(.dz-picker[data-invalid]){border-color:var(--dz-color-danger)}' +
  ':where(.dz-picker[data-disabled]){opacity:.5}' +
  '@media (hover:hover){:where(.dz-picker:not([data-disabled]):has(.dz-picker-button:hover)){background-color:var(--dz-color-surface-muted)}}' +
  `:where(.dz-picker:has(.dz-picker-button:focus-visible)){${FOCUS_RING}}` +
  // The button fills the box, so the whole field is clickable.
  `:where(.dz-picker-button){${BUTTON}align-items:center;flex:1 1 0%;flex-direction:row;outline-style:none;` +
  'padding:var(--dz-space-1-5) var(--dz-space-3);text-align:start}' +
  ':where(.dz-picker[data-size="lg"] .dz-picker-button,.dz-picker[data-size="xl"] .dz-picker-button){padding-left:var(--dz-space-4);padding-right:var(--dz-space-4)}' +
  ':where(.dz-picker-button:disabled){cursor:default}' +
  `:where(.dz-picker-content){${BOX}flex:1 1 0%}` +
  `:where(.dz-picker-label){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-medium);` +
  'font-size:var(--dz-font-size-xs);font-weight:var(--dz-font-weight-medium);line-height:var(--dz-leading-xs)}' +
  `:where(.dz-picker-value){${TEXT}color:var(--dz-color-foreground);font-family:var(--dz-font-family-regular);` +
  'max-width:100%;overflow:hidden;overflow-wrap:normal;text-overflow:ellipsis;white-space:nowrap}' +
  ':where(.dz-picker-value[data-placeholder]){color:var(--dz-color-foreground-muted)}' +
  `:where(.dz-picker-icon){${BOX}align-items:center;justify-content:center}` +
  ':where(.dz-picker-icon[data-side="left"]){margin-right:8px}:where(.dz-picker-icon[data-side="right"]){margin-left:8px}' +
  // After the value's own rule, whose text defaults would otherwise reset the size.
  size('sm') + size('md') + size('lg') + size('xl')
