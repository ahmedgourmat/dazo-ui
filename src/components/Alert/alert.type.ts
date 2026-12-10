import type { ReactNode, Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { Tone } from '../../styles/color'
import type { DazoStyleProp, DazoTextStyle, HostHandle } from '../../styles/style.types'

export interface AlertProps extends Omit<CommonProps, 'children' | 'scrollable'> {
  /** The alert's View. */
  ref?: Ref<HostHandle>
  testID?: string
  /** What happened, in a few words. */
  title: string
  /** More detail under the title. */
  description?: string
  /** Extra content under the description. */
  children?: ReactNode
  /** neutral · info · success · warning · danger. Default neutral. Danger alerts interrupt screen readers. */
  tone?: Tone
  /** A button or link under the text, e.g. `<Button label="Add card" size="sm" />`. */
  action?: ReactNode
  /** Shows a dismiss button that calls this. */
  onDismiss?: () => void
  /** Replaces the tone's icon; pass null to show none. */
  icon?: ReactNode | null
  titleStyle?: DazoStyleProp<DazoTextStyle>
  descriptionStyle?: DazoStyleProp<DazoTextStyle>
}
