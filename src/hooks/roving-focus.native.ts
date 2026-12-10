import type { RovingFocusOptions } from './roving-focus.type'

export type { RovingFocusOptions }

/**
 * Arrow-key focus between the items of a list, menu or tab bar. Keyboard focus
 * only exists on the web; on iOS and Android screen readers move between items
 * themselves, so this returns nothing to spread.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- same signature as the web version
export const useRovingFocus = (options?: RovingFocusOptions): object => ({})
