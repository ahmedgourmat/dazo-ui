import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, useFonts } from '@expo-google-fonts/poppins'
import { Container, OverlayHost, ThemeProvider, Toaster } from 'dazo-ui'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { BuildingBlocksSection } from './showcase/sections/BuildingBlocksSection'
import { ButtonsSection } from './showcase/sections/ButtonsSection'
import { FeedbackSection } from './showcase/sections/FeedbackSection'
import { FormSection } from './showcase/sections/FormSection'
import { OverlaysSection } from './showcase/sections/OverlaysSection'
import { PopoverSection } from './showcase/sections/PopoverSection'
import { MenuTooltipSection } from './showcase/sections/MenuTooltipSection'
import { NavigationSection } from './showcase/sections/NavigationSection'
import { InputsSection } from './showcase/sections/InputsSection'
import { HeroSection } from './showcase/sections/HeroSection'
import { TableSection } from './showcase/sections/TableSection'
import { TextContainerSection } from './showcase/sections/TextContainerSection'

// Keep the splash screen up until the fonts load, so nothing is drawn (or
// measured: tab indicators, popovers) with the system font first.
void SplashScreen.preventAutoHideAsync()

// Outside the component: the same object on every render.
const poppins = {
  fontFamily: {
    regular: 'Poppins_400Regular',
    medium: 'Poppins_500Medium',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
  },
}

export default function App(): React.JSX.Element | null {
  const [loaded, error] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold })

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync()
  }, [loaded, error])

  if (!loaded && !error) return null

  return (
    // If the fonts failed to load, the system font is used instead.
    <ThemeProvider colorScheme='dark' theme={error ? undefined : poppins}>
      <Toaster>
      <OverlayHost>
      <Container
        scrollable
        backgroundColor='background'
        padding='lg'
        paddingBottom='xxl'
      >
        <Container maxWidth={840} style={{ width: '100%', alignSelf: 'center' } as any}>
          <HeroSection />
          <ButtonsSection />
          <TextContainerSection />
          <FormSection />
          <FeedbackSection />
          <OverlaysSection />
          <PopoverSection />
          <MenuTooltipSection />
          <NavigationSection />
          <InputsSection />
          <BuildingBlocksSection />
          <TableSection />
        </Container>
      </Container>
      </OverlayHost>
      </Toaster>
    </ThemeProvider>
  )
}