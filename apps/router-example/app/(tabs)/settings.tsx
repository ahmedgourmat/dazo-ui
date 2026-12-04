import { Accordion, Avatar, Container, ListGroup, ListItem, SegmentedControl, Switch, Tabs, Text } from 'dazo-ui'
import { Link } from 'expo-router'
import { useState } from 'react'
import { useAppearance, type Appearance } from '../../components/Appearance'
import { Screen } from '../../components/Screen'

export default function SettingsScreen() {
  const { appearance, setAppearance } = useAppearance()
  const [notifications, setNotifications] = useState(true)

  return (
    <Screen>
      <ListGroup title='Account'>
        {/* <Link asChild> passes onPress and href to the ListItem: Expo Router navigates. */}
        <Link href='/details' asChild>
          <ListItem title='Alex Morgan' description='alex@example.com' leading={<Avatar name='Alex Morgan' />} trailing='chevron' />
        </Link>
        <ListItem
          title='Notifications'
          trailing={<Switch accessibilityLabel='Notifications' checked={notifications} onChange={setNotifications} />}
        />
        {/* A full URL without onPress opens in the browser (Linking). */}
        <ListItem title='Documentation' href='https://github.com/ahmedgourmat/dazo-ui' trailing='chevron' />
      </ListGroup>

      <Container gap='sm'>
        <Text variant='subtitle'>Appearance</Text>
        <SegmentedControl
          accessibilityLabel='Appearance'
          value={appearance}
          onChange={(value) => setAppearance(value as Appearance)}
          fullWidth
          options={[
            { label: 'System', value: 'system' },
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
          ]}
        />
      </Container>

      {/* In-screen tabs: not the app's tab bar, which belongs to the navigator. */}
      <Tabs defaultValue='privacy'>
        <Tabs.List accessibilityLabel='Settings sections'>
          <Tabs.Tab value='privacy' label='Privacy' />
          <Tabs.Tab value='security' label='Security' />
          <Tabs.Tab value='devices' label='Devices' badge={2} />
        </Tabs.List>
        <Tabs.Panel value='privacy'>
          <Text>Who can see your profile.</Text>
        </Tabs.Panel>
        <Tabs.Panel value='security'>
          <Text>Password and two-factor authentication.</Text>
        </Tabs.Panel>
        <Tabs.Panel value='devices'>
          <Text>Two devices are signed in.</Text>
        </Tabs.Panel>
      </Tabs>

      <Accordion collapsible>
        <Accordion.Item value='export' title='Export your data'>
          <Text>A copy of your data is emailed to you within a day.</Text>
        </Accordion.Item>
        <Accordion.Item value='delete' title='Delete your account'>
          <Text>Your projects are deleted after 30 days.</Text>
        </Accordion.Item>
      </Accordion>
    </Screen>
  )
}
