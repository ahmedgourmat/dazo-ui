import { Poppins_400Regular, Poppins_500Medium, Poppins_700Bold, useFonts } from '@expo-google-fonts/poppins'
import { OverlayHost, ThemeProvider } from 'dazo-ui'
import { useNavigationTheme } from 'dazo-ui/navigation'
import { Stack } from 'expo-router'
import { ThemeProvider as NavigationThemeProvider } from 'expo-router/react-navigation'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { AppearanceProvider } from '../components/Appearance'

// Edge case 6, startup and fonts: keep the splash screen up until the fonts
// load, so nothing is drawn (or measured: tab indicators, popovers) with the
// fallback font first.
void SplashScreen.preventAutoHideAsync()

// Outside the component: the same object on every render, so the theme isn't rebuilt.
const poppins = {
  fontFamily: { regular: 'Poppins_400Regular', medium: 'Poppins_500Medium', semibold: 'Poppins_500Medium', bold: 'Poppins_700Bold' },
}

function RootNavigator() {
  return (
    // Headers, the tab bar and screen backgrounds take dazo-ui's colors and fonts,
    // and follow dark mode with it.
    <NavigationThemeProvider value={useNavigationTheme()}>
      {/* Edge case 2, header menus: headers are drawn by the navigator, outside
          every screen, so a Menu in a header needs a host around the navigator. */}
      <OverlayHost>
        <Stack>
          <Stack.Screen name='(tabs)' options={{ headerShown: false }} />
          <Stack.Screen name='details' options={{ title: 'Details' }} />
          {/* Edge case 1: iOS draws a native modal above everything, this host included. */}
          <Stack.Screen name='modal' options={{ presentation: 'modal', title: 'Native modal' }} />
        </Stack>
      </OverlayHost>
    </NavigationThemeProvider>
  )
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_700Bold })

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync()
  }, [loaded, error])

  if (!loaded && !error) return null

  return (
    // 'system' follows the device's dark mode; Settings can force light or dark,
    // and the header and tab bar switch with the screens. If the fonts failed
    // to load, the system font is used instead.
    <AppearanceProvider>
      {(appearance) => (
        <ThemeProvider colorScheme={appearance} theme={error ? undefined : poppins}>
          <StatusBar style={appearance === 'system' ? 'auto' : appearance === 'dark' ? 'light' : 'dark'} />
          <RootNavigator />
        </ThemeProvider>
      )}
    </AppearanceProvider>
  )
}
