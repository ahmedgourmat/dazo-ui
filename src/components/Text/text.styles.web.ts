// Text on the web: a <span> with React Native Text's defaults (.dz-text in the
// base sheet) and the variant's font. Props that change per use (size, color,
// line height) are inline styles that read the same variables.
const font = (step: string, weight: string, color = 'foreground'): string =>
  `color:var(--dz-color-${color});font-size:var(--dz-font-size-${step});line-height:var(--dz-leading-${step});` +
  `font-weight:var(--dz-font-weight-${weight});font-family:var(--dz-font-family-${weight});`

export const TEXT_CSS: string =
  `:where(.dz-text[data-variant]){${font('base', 'regular')}}` +
  `:where(.dz-text[data-variant="title"]){${font('2xl', 'semibold')}}` +
  `:where(.dz-text[data-variant="subtitle"]){${font('lg', 'medium')}}` +
  `:where(.dz-text[data-variant="caption"]){${font('sm', 'regular', 'foreground-muted')}}` +
  // `lines`: one line ends in an ellipsis; more are clamped.
  ':where(.dz-text[data-lines]){max-width:100%;overflow:hidden}' +
  ':where(.dz-text[data-lines="1"]){overflow-wrap:normal;text-overflow:ellipsis;white-space:nowrap}' +
  ':where(.dz-text[data-lines="many"]){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--dz-lines)}'
