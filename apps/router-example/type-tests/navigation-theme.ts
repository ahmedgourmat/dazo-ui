// Fails `pnpm typecheck` (and CI) if dazo-ui/navigation's theme stops matching
// React Navigation's. app/_layout.tsx checks the same against Expo Router's
// copy of React Navigation, by passing it to its ThemeProvider.
import type { Theme } from '@react-navigation/native'
import type { NavigationTheme } from 'dazo-ui/navigation'

export const asReactNavigationTheme = (theme: NavigationTheme): Theme => theme
