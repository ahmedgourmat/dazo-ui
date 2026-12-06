import { Alert, Button, Container, Menu, Popover, Text } from 'dazo-ui'
import { useRouter } from 'expo-router'
import { Screen } from '../components/Screen'

/**
 * Edge case 1: on iOS, `presentation: 'modal'` is a native modal, drawn above
 * the whole app, the root OverlayHost included. Overlays opened in it must
 * render in a host inside the modal: <Screen> gives it one.
 */
export default function ModalScreen() {
  const router = useRouter()
  return (
    <Screen bottomInset>
      <Alert
        tone='info'
        title='A native modal has its own host'
        description='Without the OverlayHost inside this modal, the menu below would open behind it.'
      />
      <Container flexDirection='row' gap='sm'>
        <Menu trigger={<Button label='Menu' />} accessibilityLabel='Actions'>
          <Menu.Item label='Rename' />
          <Menu.Item label='Close the modal' onSelect={() => router.back()} />
        </Menu>
        <Popover trigger={<Button label='Popover' variant='outline' />} accessibilityLabel='Details'>
          <Container padding='md' style={{ width: 220 }}>
            <Text>Drawn inside the modal.</Text>
          </Container>
        </Popover>
      </Container>
    </Screen>
  )
}
