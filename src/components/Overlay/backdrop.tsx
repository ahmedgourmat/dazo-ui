import type { JSX } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { useTheme } from '../../providers'
import { Motion } from './motion'

type BackdropProps = {
  visible: boolean
  duration: number
  /** Called when the backdrop is pressed; leave it out when pressing shouldn't close. */
  onPress?: () => void
}

/**
 * The dim layer behind a modal overlay. Hidden from screen readers and out of
 * the tab order: they close overlays with Escape, Back or a button instead.
 */
export const Backdrop = ({ visible, duration, onPress }: BackdropProps): JSX.Element => {
  const { motion } = useTheme()
  return (
    <Motion visible={visible} from={{ opacity: 0 }} duration={duration} easing={motion.easing.standard} style={StyleSheet.absoluteFill}>
      <Pressable
        accessible={false}
        aria-hidden
        tabIndex={-1}
        onPress={onPress}
        style={[StyleSheet.absoluteFill, styles.dim]}
      />
    </Motion>
  )
}

const styles = StyleSheet.create({
  dim: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
})
