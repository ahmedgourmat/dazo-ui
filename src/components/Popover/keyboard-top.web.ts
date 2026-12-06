/**
 * Web: no keyboard to avoid. Browsers shrink the visual viewport for the
 * on-screen keyboard and scroll the focused field into view themselves.
 */
export const useKeyboardTop: (enabled: boolean) => number | null = () => null
