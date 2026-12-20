import type { Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { ControlSize } from '../../styles/tokens'
import type { DazoStyleProp, DazoViewStyle, HostHandle } from '../../styles/style.types'

interface SliderBaseProps extends Omit<CommonProps, 'children' | 'scrollable' | 'style'> {
  /** The view around the label and the track. */
  ref?: Ref<HostHandle>
  testID?: string
  /** The lowest value. Default 0. */
  min?: number
  /** The highest value. Default 100. Values are `min` plus a whole number of steps, up to `max`. */
  max?: number
  /** The distance between values. Default 1; 0.1 and other fractions work. */
  step?: number
  disabled?: boolean
  /** horizontal (default), or vertical: the lowest value at the bottom. Give a vertical slider a height. */
  orientation?: 'horizontal' | 'vertical'
  /** Track 4 / 6 / 8 / 10, thumb 16 / 20 / 24 / 28. Default md. */
  size?: ControlSize
  /** Shown above the track, and the name screen readers use. */
  label?: string
  /** Show the current value above the track, at the end. */
  showValueLabel?: boolean
  /** How values are shown and read out: `(value) => \`${value} %\``. */
  formatValue?: (value: number) => string
  /** The name screen readers use when there is no `label`. */
  accessibilityLabel?: string
  style?: DazoStyleProp<DazoViewStyle>
}

export interface SliderSingleProps extends SliderBaseProps {
  /** Without `range`: one thumb, one number. */
  range?: false
  /** The value, when you control it (with `onChange`). */
  value?: number
  /** The starting value when you don't control it. Default `min`. */
  defaultValue?: number
  /** Called while the user moves the thumb, each time the value changes by a step. */
  onChange?: (value: number) => void
  /** Called once when the user lets go (and after each key press): save or fetch here. */
  onSlidingComplete?: (value: number) => void
}

export interface SliderRangeProps extends SliderBaseProps {
  /** Two thumbs, for a range: `[low, high]`. They can meet but not cross. */
  range: true
  value?: [number, number]
  /** Default `[min, max]`. */
  defaultValue?: [number, number]
  onChange?: (value: [number, number]) => void
  onSlidingComplete?: (value: [number, number]) => void
  /** What screen readers call the two thumbs, after the label. Default ['Minimum', 'Maximum']. */
  thumbLabels?: [string, string]
}

export type SliderProps = SliderSingleProps | SliderRangeProps
