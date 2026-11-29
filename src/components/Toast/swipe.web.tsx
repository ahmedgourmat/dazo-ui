import type { JSX, ReactNode } from 'react'

/** Web: no swiping (toasts have a dismiss button and work with the keyboard). */
export const Swipeable = ({ children }: { onSwiped: () => void; children: ReactNode }): JSX.Element => <>{children}</>
