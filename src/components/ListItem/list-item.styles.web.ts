import { BOX, BUTTON, FOCUS_RING, TEXT } from '../../styles/css.web'

const ROW = 'align-items:center;flex-direction:row;min-height:52px;padding:var(--dz-space-3) var(--dz-space-4);'
const LINE = 'max-width:100%;overflow:hidden;'

export const LIST_ITEM_CSS: string =
  `:where(.dz-list-item){${BOX}${ROW}}` +
  // Pressable rows: a <button> or an <a>, full width, text on the start side.
  `:where(.dz-list-item[data-pressable]){${BUTTON}${ROW}text-align:start;width:100%;color:inherit}` +
  ':where(.dz-list-item[data-description]){min-height:64px}' +
  ':where(.dz-list-item[data-selected]){background-color:var(--dz-color-secondary)}' +
  '@media (hover:hover){:where(.dz-list-item[data-pressable]:not([aria-disabled="true"]):hover){background-color:var(--dz-color-secondary)}}' +
  ':where(.dz-list-item[data-pressable]:not([aria-disabled="true"]):active){background-color:var(--dz-color-secondary)}' +
  ':where(.dz-list-item[aria-disabled="true"]){cursor:default;opacity:.5}' +
  // Inside the row: a ListGroup clips anything outside it.
  `:where(.dz-list-item:focus-visible){${FOCUS_RING}outline-offset:-2px}` +
  `:where(.dz-list-item-leading){${BOX}margin-inline-end:var(--dz-space-3)}` +
  `:where(.dz-list-item-trailing){${BOX}margin-inline-start:var(--dz-space-3)}` +
  `:where(.dz-list-item-text){${BOX}flex:1 1 0%}` +
  `:where(.dz-list-item-title){${TEXT}${LINE}color:var(--dz-color-foreground);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-base);line-height:var(--dz-leading-base);overflow-wrap:normal;text-overflow:ellipsis;white-space:nowrap}' +
  `:where(.dz-list-item-description){${TEXT}${LINE}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm);` +
  'line-height:var(--dz-leading-sm);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}' +
  `:where(.dz-list-item-chevron){${TEXT}color:var(--dz-color-foreground-subtle);font-size:var(--dz-font-size-xl);margin-inline-start:var(--dz-space-3)}` +
  `:where(.dz-list-item-value){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm)}` +
  `:where(.dz-list-item-lines){${BOX}flex:1 1 0%;gap:var(--dz-space-1-5)}` +
  // ListGroup
  `:where(.dz-list-group){${BOX}}` +
  `:where(.dz-list-group-panel){${BOX}background-color:var(--dz-color-surface);border-color:var(--dz-color-border);` +
  'border-radius:var(--dz-radius-lg);border-width:var(--dz-border-width-thin);overflow:hidden}' +
  // Starts under the text, as in iOS and Android settings lists.
  `:where(.dz-list-group-line){${BOX}background-color:var(--dz-color-border);height:var(--dz-border-width-thin);margin-inline-start:var(--dz-space-4)}` +
  `:where(.dz-list-group-note){${TEXT}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular);` +
  'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm);margin-top:var(--dz-space-2);padding:0 var(--dz-space-4)}' +
  ':where(.dz-list-group-note[data-title]){font-family:var(--dz-font-family-medium);font-weight:var(--dz-font-weight-medium);margin-bottom:var(--dz-space-2);margin-top:0}'
