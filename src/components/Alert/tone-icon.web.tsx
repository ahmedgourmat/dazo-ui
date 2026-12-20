'use client'

import type { JSX } from 'react'
import { BOX, Css, TEXT } from '../../styles/css.web'
import type { Tone } from '../../styles/color'

// Different glyphs, and a different shape for warning, so the tone isn't told
// by color alone.
const GLYPHS: Record<Tone, string> = {
  neutral: 'i',
  info: 'i',
  success: '✓',
  warning: '!',
  danger: '!',
}

const TONES = ['danger', 'success', 'warning', 'info'] as const

const CSS =
  `:where(.dz-tone-icon){${BOX}align-items:center;height:20px;justify-content:center;width:20px;` +
  '--dz-tone:var(--dz-color-primary);--dz-tone-foreground:var(--dz-color-primary-foreground)}' +
  TONES.map((tone) => `:where(.dz-tone-icon[data-tone="${tone}"]){--dz-tone:var(--dz-color-${tone});--dz-tone-foreground:var(--dz-color-${tone}-foreground)}`).join('') +
  `:where(.dz-tone-icon-shape){${BOX}background-color:var(--dz-tone);border-radius:10px;height:20px;position:absolute;width:20px}` +
  ':where(.dz-tone-icon[data-tone="warning"]>.dz-tone-icon-shape){border-radius:3px;height:15px;transform:rotate(45deg);width:15px}' +
  `:where(.dz-tone-icon-glyph){${TEXT}color:var(--dz-tone-foreground);font-family:var(--dz-font-family-bold);` +
  'font-size:12px;font-weight:var(--dz-font-weight-bold);line-height:14px;position:relative;text-align:center}'

/** The icon of a message's tone (Alert, Toast). Decorative: the text says what happened. */
export const ToneIcon = ({ tone }: { tone: Tone }): JSX.Element => (
  <div aria-hidden className='dz-tone-icon' data-tone={tone}>
    <Css id='dz-tone-icon' css={CSS} />
    <div className='dz-tone-icon-shape' />
    <span className='dz-tone-icon-glyph'>{GLYPHS[tone]}</span>
  </div>
)
