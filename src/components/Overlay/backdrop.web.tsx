'use client'

import type { JSX } from 'react'
import { useTheme } from '../../providers'
import { Css } from '../../styles/css.web'
import { Motion } from './motion'

type BackdropProps = {
  visible: boolean
  duration: number
  /** Called when the backdrop is pressed; leave it out when pressing shouldn't close. */
  onPress?: () => void
}

const CSS = ':where(.dz-backdrop){background-color:rgba(0,0,0,.4);inset:0;position:absolute}'
const FILL = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const

/**
 * The dim layer behind a modal overlay. Hidden from screen readers and out of
 * the tab order: they close overlays with Escape or a button instead.
 */
export const Backdrop = ({ visible, duration, onPress }: BackdropProps): JSX.Element => {
  const { motion } = useTheme()
  return (
    <Motion visible={visible} from={{ opacity: 0 }} duration={duration} easing={motion.easing.standard} style={FILL}>
      <Css id='dz-backdrop' css={CSS} />
      <div aria-hidden className='dz-backdrop' onClick={onPress} />
    </Motion>
  )
}
