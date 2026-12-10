import type { Theme } from '../../styles/theme'

/**
 * The placeholder color: visible against every surface of the mode. In dark
 * mode `border` equals `surfaceMuted` and `surfaceElevated` (#262626), so table
 * headers and menus would hide it; `borderStrong` stands out from all of them.
 */
export const skeletonColor = (theme: Theme): string =>
  theme.mode === 'dark' ? theme.colors.borderStrong : theme.colors.border

/** For text inside a placeholder: it keeps its size but isn't seen. */
export const HIDDEN_TEXT = { color: 'transparent' } as const
