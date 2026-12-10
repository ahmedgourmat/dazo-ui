import type { JSX } from 'react'
import { StyleSheet, View } from 'react-native'
import type { CaretProps } from './caret.type'

export type { CaretProps } from './caret.type'

/** A whole blink: on, then off. */
const PERIOD = 1000

/**
 * Web: the blinking caret, a CSS animation (no Animated on the web). It
 * starts visible each time it mounts: key it by the cell.
 */
export const Caret = ({ blink, style }: CaretProps): JSX.Element => (
  <View aria-hidden style={[style, blink && styles.blink]} />
)

const styles = StyleSheet.create({
  // react-native-web turns these into a CSS animation. React Native's types don't list them.
  blink: {
    animationKeyframes: [{ '0%': { opacity: 1 }, '50%': { opacity: 0 }, '100%': { opacity: 1 } }],
    animationDuration: `${PERIOD}ms`,
    animationTimingFunction: 'steps(1, end)',
    animationIterationCount: 'infinite',
  } as object,
})
