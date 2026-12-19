import { BOX, BUTTON, FOCUS_RING, TEXT } from '../../styles/css.web'

const TONES = ['danger', 'success', 'warning', 'info'] as const
const SMALL = 'font-size:var(--dz-font-size-sm);line-height:var(--dz-leading-sm);'

export const ALERT_CSS: string =
  `:where(.dz-alert){${BOX}align-items:flex-start;align-self:stretch;flex-direction:row;gap:var(--dz-space-3);overflow:hidden;` +
  'padding:var(--dz-space-3) var(--dz-space-3) var(--dz-space-3) var(--dz-space-4);background-color:var(--dz-color-surface-muted);' +
  'border-color:var(--dz-color-border);border-radius:var(--dz-radius-md);border-width:var(--dz-border-width-thin)}' +
  // The tone's accent bar on the leading edge.
  `:where(.dz-alert-accent){${BOX}background-color:var(--dz-color-primary);bottom:0;left:0;position:absolute;top:0;width:3px}` +
  TONES.map((tone) => `:where(.dz-alert[data-tone="${tone}"]>.dz-alert-accent){background-color:var(--dz-color-${tone})}`).join('') +
  `:where(.dz-alert-icon-space){${BOX}height:20px;width:20px}` +
  `:where(.dz-alert-content){${BOX}flex:1 1 0%;gap:var(--dz-space-1)}` +
  `:where(.dz-alert-title){${TEXT}${SMALL}color:var(--dz-color-foreground);font-family:var(--dz-font-family-semibold);font-weight:var(--dz-font-weight-semibold)}` +
  `:where(.dz-alert-description){${TEXT}${SMALL}color:var(--dz-color-foreground-muted);font-family:var(--dz-font-family-regular)}` +
  `:where(.dz-alert-action){${BOX}align-self:flex-start;margin-top:var(--dz-space-2)}` +
  `:where(.dz-alert-dismiss){${BUTTON}align-items:center;border-radius:var(--dz-radius-sm);height:24px;justify-content:center;width:24px}` +
  '@media (hover:hover){:where(.dz-alert-dismiss:hover){background-color:var(--dz-color-secondary)}}' +
  `:where(.dz-alert-dismiss:focus-visible){${FOCUS_RING}}` +
  // A 24px button with a 48px touch area, as hitSlop gives it on iOS and Android.
  ':where(.dz-alert-dismiss)::after{content:"";inset:-12px;position:absolute}' +
  `:where(.dz-alert-dismiss-glyph){${TEXT}color:var(--dz-color-foreground-muted);font-size:var(--dz-font-size-sm)}`
