import { Container, OverlayHost, ThemeProvider, Toaster } from 'dazo-ui'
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

export default function App(): React.JSX.Element {
  return (
    <ThemeProvider colorScheme='dark' theme={{
      fontFamily: {
        regular: 'Open Sans',
        medium: 'Open Sans',
        bold: 'Open Sans',
      }
    }}>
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