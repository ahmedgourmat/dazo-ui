import { BOX, FOCUS_RING, TEXT } from '../../styles/css.web'

export const RADIO_CSS: string =
  `:where(.dz-radio-group){${BOX}gap:12px}` +
  `:where(.dz-radio){${BOX}align-items:center;border-radius:var(--dz-radius-sm);cursor:pointer;flex-direction:row;min-height:44px;outline:none}` +
  ':where(.dz-radio-group[data-direction="row"]>.dz-radio){margin-right:16px}' +
  ':where(.dz-radio[aria-disabled="true"]){cursor:default;opacity:.5}' +
  `:where(.dz-radio:focus-visible){${FOCUS_RING}}` +
  // `input` has 3:1 contrast, so an unselected circle is still easy to see.
  `:where(.dz-radio-circle){${BOX}align-items:center;background-color:var(--dz-color-surface);border-color:var(--dz-color-input);` +
  'border-radius:10px;border-width:var(--dz-border-width-thin);height:20px;justify-content:center;margin-right:12px;width:20px}' +
  ':where(.dz-radio[aria-checked="true"]>.dz-radio-circle){border-color:var(--dz-radio-color,var(--dz-color-primary))}' +
  `:where(.dz-radio-dot){${BOX}background-color:var(--dz-radio-color,var(--dz-color-primary));border-radius:5px;height:10px;width:10px}` +
  `:where(.dz-radio-icon){${BOX}margin-right:8px}` +
  `:where(.dz-radio-label){${TEXT}color:var(--dz-color-foreground);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-base);line-height:var(--dz-leading-base)}' +
  `:where(.dz-radio-skeleton){${BOX}align-items:center;flex-direction:row;min-height:44px}` +
  ':where(.dz-radio-group[data-direction="row"]>.dz-radio-skeleton){margin-right:16px}'
