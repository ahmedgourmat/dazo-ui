import type { JSX } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../providers'
import { toneColors, type Tone } from '../../styles/color'

// Different glyphs, and a different shape for warning, so the tone isn't told
// by color alone.
const GLYPHS: Record<Tone, string> = {
  neutral: 'i',
  info: 'i',
  success: '✓',
  warning: '!',
  danger: '!',
}

/** The icon of a message's tone (Alert, Toast). Decorative: the text says what happened. */
export const ToneIcon = ({ tone }: { tone: Tone }): JSX.Element => {
  const theme = useTheme()
  const { color, foreground } = toneColors(tone, theme)
  const diamond = tone === 'warning'

  return (
    <View aria-hidden style={styles.box}>
      <View style={[styles.shape, { backgroundColor: color }, diamond ? styles.diamond : styles.circle]} />
      <Text
        maxFontSizeMultiplier={1}
        style={[
          styles.glyph,
          { color: foreground, fontFamily: theme.fontFamily.bold, fontWeight: theme.fontWeight.bold },
        ]}
      >
        {GLYPHS[tone]}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shape: {
    position: 'absolute',
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  diamond: {
    width: 15,
    height: 15,
    borderRadius: 3,
    transform: [{ rotate: '45deg' }],
  },
  glyph: {
    fontSize: 12,
    lineHeight: 14,
    textAlign: 'center',
  },
})
