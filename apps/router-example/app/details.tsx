import { Alert, Button, Container, Dialog, Sheet, Text } from 'dazo-ui'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Screen } from '../components/Screen'

function Details() {
  const router = useRouter()
  const [sheet, setSheet] = useState(false)
  const [dialog, setDialog] = useState(false)

  return (
    <>
      <Alert
        tone='info'
        title='Android Back'
        description='Open the sheet, then press Back: the sheet closes and the screen stays. Press Back again to leave.'
      />
      <Button label='Open sheet' onPress={() => setSheet(true)} />

      <Alert
        tone='warning'
        title='Leaving with an overlay open'
        description='The dialog belongs to this screen’s host. Navigating away unmounts the screen, and the dialog with it: it doesn’t reappear on the next screen.'
      />
      <Button label='Open dialog' variant='secondary' onPress={() => setDialog(true)} />

      <Sheet open={sheet} onOpenChange={setSheet} side='bottom' title='Back closes this first'>
        <Container gap='md'>
          <Text>Overlays add their Back listener after the navigator’s, so they get Back first.</Text>
          <Button label='Close' fullWidth onPress={() => setSheet(false)} />
        </Container>
      </Sheet>

      <Dialog
        open={dialog}
        onOpenChange={setDialog}
        title='Leave this screen?'
        description='Go back while this dialog is open: it unmounts with the screen.'
        actions={
          <>
            <Button label='Stay' variant='outline' onPress={() => setDialog(false)} />
            <Button label='Go back now' onPress={() => router.back()} />
          </>
        }
      />
    </>
  )
}

export default function DetailsScreen() {
  // No tab bar on this screen: toasts keep clear of the home indicator.
  return (
    <Screen bottomInset>
      <Details />
    </Screen>
  )
}
