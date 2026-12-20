import { BOX, TEXT } from '../../styles/css.web'

const SMALL = 'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm);'
const ROW = `${BOX}flex-direction:row;min-height:48px;border-bottom:1px solid var(--dz-color-border);`

export const TABLE_CSS: string =
  // A border rather than a shadow: the table sits on the page, not above it.
  `:where(.dz-table){${BOX}overflow:hidden;background-color:var(--dz-color-surface);border-color:var(--dz-color-border);` +
  'border-radius:var(--dz-radius-lg);border-width:var(--dz-border-width-thin)}' +
  `:where(.dz-table-header){${ROW}background-color:var(--dz-color-surface-muted)}` +
  `:where(.dz-table-row){${ROW}}` +
  // The table's own border closes the last row.
  ':where(.dz-table-row:last-child){border-bottom-width:0}' +
  `:where(.dz-table-cell){${BOX}align-items:flex-start;justify-content:center;padding:12px 16px}` +
  ':where(.dz-table-cell[data-align="center"]){align-items:center}:where(.dz-table-cell[data-align="right"]){align-items:flex-end}' +
  `:where(.dz-table-heading){${TEXT}${SMALL}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium)}` +
  `:where(.dz-table-text){${TEXT}${SMALL}color:var(--dz-color-foreground);font-family:var(--dz-font-family-regular)}` +
  `:where(.dz-table-empty){${BOX}align-items:center;justify-content:center;min-height:72px;padding:0 16px}` +
  `:where(.dz-table-empty-text){${TEXT}${SMALL}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular)}` +
  // Horizontal scrolling, without a scroll bar, as on iOS and Android.
  `:where(.dz-table-scroll){${BOX}flex-direction:row;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}` +
  ':where(.dz-table-scroll)::-webkit-scrollbar{display:none}' +
  `:where(.dz-table-scroll-content){${BOX}flex-direction:row;flex-grow:1}` +
  `:where(.dz-table-scroll-inner){${BOX}min-width:100%}`
