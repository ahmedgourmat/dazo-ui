'use client'

import type { JSX } from 'react'
import { BaseCss, Css } from '../styles/css.web'

// The same drawing as React Native's ActivityIndicator on the web: a faint
// ring and a quarter arc, turning every 0.75s. It keeps turning when the user
// asks for less motion: it is essential feedback and doesn't move across the screen.
const CSS = ':where(.dz-spin){display:flex;flex-shrink:0;animation:dz-spin .75s linear infinite}'

/** A spinning ring `diameter` pixels wide, in `color` (any CSS color). Hidden from screen readers. */
export const Spin = ({ diameter, color }: { diameter: number; color: string }): JSX.Element => (
  <span aria-hidden className='dz-spin' style={{ width: diameter, height: diameter }}>
    <BaseCss />
    <Css id='dz-spin' css={CSS} />
    <svg height='100%' viewBox='0 0 32 32' width='100%'>
      <circle cx='16' cy='16' fill='none' r='14' strokeWidth='4' style={{ stroke: color, opacity: 0.2 }} />
      <circle cx='16' cy='16' fill='none' r='14' strokeWidth='4' style={{ stroke: color, strokeDasharray: 80, strokeDashoffset: 60 }} />
    </svg>
  </span>
)
