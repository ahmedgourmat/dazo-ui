import { useColorScheme as useSystemColorScheme } from 'react-native'

/** The system's color scheme: 'light' or 'dark', or null while it is unknown. */
export const useColorScheme = (): 'light' | 'dark' | null => {
  const scheme = useSystemColorScheme()
  return scheme === 'light' || scheme === 'dark' ? scheme : null
}
