import { Button, Menu } from 'dazo-ui'
import { Tabs, useRouter } from 'expo-router'

/**
 * Edge case 2: this Menu lives in the header, which the navigator draws
 * outside the screens. It opens in the OverlayHost around the whole navigator
 * (app/_layout.tsx), not in a screen's host.
 */
function HeaderMenu() {
  const router = useRouter()
  return (
    <Menu trigger={<Button label='More' variant='ghost' size='sm' />} placement='bottom-end' accessibilityLabel='More'>
      <Menu.Item label='Open details' onSelect={() => router.push('/details')} />
      <Menu.Item label='Open a native modal' onSelect={() => router.push('/modal')} />
    </Menu>
  )
}

// Edge case 5, nested navigators: these tabs are a navigator inside the root
// Stack. Each overlay uses the nearest host: a screen's own, or the root one.
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerRight: () => <HeaderMenu /> }}>
      <Tabs.Screen name='index' options={{ title: 'Home' }} />
      {/* The badge takes the theme's `notification` color: dazo-ui's danger. */}
      <Tabs.Screen name='settings' options={{ title: 'Settings', tabBarBadge: 3 }} />
    </Tabs>
  )
}
