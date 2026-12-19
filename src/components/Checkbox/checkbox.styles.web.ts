import { BOX, FOCUS_RING, TEXT } from '../../styles/css.web'

export const CHECKBOX_CSS: string =
  // The 44px touch height is centered on the row, not left as a gap below it.
  `:where(.dz-checkbox){${BOX}align-items:flex-start;border-radius:var(--dz-radius-sm);cursor:pointer;justify-content:center;min-height:44px;outline:none}` +
  ':where(.dz-checkbox[aria-disabled="true"]){cursor:default}' +
  `:where(.dz-checkbox:focus-visible){${FOCUS_RING}}` +
  `:where(.dz-checkbox-content){${BOX}align-items:center;flex-direction:row;justify-content:flex-start}` +
  `:where(.dz-checkbox-box){${BOX}align-items:center;justify-content:center;margin-right:12px;` +
  'border-radius:var(--dz-radius-sm);border-width:var(--dz-border-width-thin);' +
  // `input` has 3:1 contrast, so an unchecked box is still easy to see.
  'background-color:var(--dz-color-surface);border-color:var(--dz-color-input)}' +
  ':where(.dz-checkbox[aria-checked="true"] .dz-checkbox-box){background-color:var(--dz-color-primary);border-color:var(--dz-color-primary)}' +
  `:where(.dz-checkbox-mark){${TEXT}color:var(--dz-color-primary-foreground);font-weight:var(--dz-font-weight-bold)}` +
  `:where(.dz-checkbox-label-row){${BOX}align-items:center;flex:1 1 0%;flex-direction:row}` +
  `:where(.dz-checkbox-icon){${BOX}align-items:center;justify-content:center;margin-right:8px}` +
  `:where(.dz-checkbox-label){${TEXT}color:var(--dz-color-foreground);flex:1 1 0%;font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-base);line-height:var(--dz-leading-base)}' +
  ':where(.dz-checkbox[aria-disabled="true"] .dz-checkbox-box,.dz-checkbox[aria-disabled="true"] .dz-checkbox-label){opacity:.5}'
