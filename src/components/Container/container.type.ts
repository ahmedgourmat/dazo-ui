import type { Ref } from 'react'
import type { CommonProps } from '../../styles/commonStyling.type'
import type { DazoStyleProp, DazoViewStyle, HostHandle, ScrollHandle } from '../../styles/style.types'

export interface ContainerProps extends CommonProps {
	/** The box, or the scroll view when `scrollable` (for scrollTo / scrollToEnd). */
	ref?: Ref<HostHandle | ScrollHandle>
	/** Finds the component in end-to-end tests (Detox, Maestro, Playwright). Set on the same element as `ref`; on the web it becomes `data-testid`. */
	testID?: string
	css?: DazoStyleProp<DazoViewStyle>
}