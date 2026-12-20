import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-color-scheme: dark)'

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const getSnapshot = (): 'light' | 'dark' => (window.matchMedia(QUERY).matches ? 'dark' : 'light')
// The server can't know; ThemeProvider's CSS follows the browser from the first paint.
const getServerSnapshot = (): null => null

/** The system's color scheme: 'light' or 'dark', or null while it is unknown (server rendering). */
export const useColorScheme = (): 'light' | 'dark' | null => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
