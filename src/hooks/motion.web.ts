import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const getSnapshot = (): boolean => window.matchMedia(QUERY).matches
// The server can't know: render with motion, then follow the browser.
const getServerSnapshot = (): boolean => false

/**
 * True while the user has asked the system for less motion
 * (prefers-reduced-motion). Components skip their animations then; state
 * changes still show, just without the transition.
 */
export const useReducedMotion = (): boolean => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
