import { Container, OverlayHost, Toaster } from 'dazo-ui'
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

const TestingButtons = () => {
  return (
    // The whole page shows toasts and overlays, like an app's screen would.
    // As tall as the window, with the page scrolling inside, so overlays and
    // toasts sit on the screen rather than in the middle of a long document.
    <Toaster style={{ height: '100vh' } as object}>
      <OverlayHost>
    <Container
      scrollable
      padding='xl'
    >
      <Container width='100%' alignSelf='center'>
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
  )
}

export default TestingButtons
