import { Alert, Button, Container, Popover, Sheet, Switch, Text, Tooltip, useToast } from 'dazo-ui'
import { Link } from 'expo-router'
import { useState } from 'react'
import { Screen } from '../../components/Screen'

function Home() {
  const [filters, setFilters] = useState(false)
  const { toast } = useToast()

  return (
    <>
      <Container gap='sm'>
        <Text variant='title'>dazo-ui with Expo Router</Text>
        <Text variant='caption'>
          Each screen of this example shows one of the cases in the navigation guide. Switch your device to dark mode: the
          header and the tab bar follow.
        </Text>
      </Container>

      <Alert
        tone='info'
        title='Tab bar and safe area'
        description='The sheet and the toast below open in this screen’s host: above the tab bar, never under it.'
      />

      <Container flexDirection='row' flexWrap='wrap' gap='sm'>
        <Button label='Filters sheet' onPress={() => setFilters(true)} />
        <Button label='Toast' variant='secondary' onPress={() => toast({ title: 'Saved', tone: 'success' })} />
        <Popover trigger={<Button label='Popover' variant='outline' />} accessibilityLabel='Share'>
          <Container padding='md' gap='sm' style={{ width: 220 }}>
            <Text variant='subtitle'>Share</Text>
            <Text variant='caption'>Anchored to its button, inside this screen.</Text>
          </Container>
        </Popover>
        <Tooltip content='Long-press shows a tooltip'>
          <Button label='Hold me' variant='ghost' />
        </Tooltip>
      </Container>

      <Container gap='sm'>
        <Link href='/details' asChild>
          <Button label='Details: Back and leaving with an overlay open' variant='outline' />
        </Link>
        <Link href='/modal' asChild>
          <Button label='Native modal: its own host' variant='outline' />
        </Link>
      </Container>

      <Sheet open={filters} onOpenChange={setFilters} side='bottom' title='Filters' snapPoints={[0.5, 0.9]}>
        <Container gap='md'>
          <Switch label='Only open issues' defaultChecked />
          <Switch label='Assigned to me' />
          <Button label='Apply' fullWidth onPress={() => setFilters(false)} />
        </Container>
      </Sheet>
    </>
  )
}

export default function HomeScreen() {
  return (
    <Screen>
      <Home />
    </Screen>
  )
}
