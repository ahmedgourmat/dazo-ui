import { BOX, TEXT } from '../../styles/css.web'

export const DIVIDER_CSS: string =
  `:where(.dz-divider){${BOX}align-self:stretch;background-color:var(--dz-color-border);height:var(--dz-border-width-thin)}` +
  ':where(.dz-divider[data-orientation="vertical"]){height:auto;width:var(--dz-border-width-thin)}' +
  // With a label: a row of line, text, line.
  `:where(.dz-divider-labelled){${BOX}align-items:center;align-self:stretch;flex-direction:row;gap:var(--dz-space-3)}` +
  ':where(.dz-divider-labelled>.dz-divider){align-self:auto;flex:1 1 0%}' +
  `:where(.dz-divider-label){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm)}'
