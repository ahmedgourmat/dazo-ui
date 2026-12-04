import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import { Accordion, ListItem, SegmentedControl, Tabs, Text } from 'dazo-ui'
import { Linking } from 'react-native'
import { renderWithTheme } from './utils'

// Tabs, SegmentedControl, Accordion and ListItem on React Native itself:
// what VoiceOver and TalkBack get, and the code paths only iOS and Android run.

afterEach(() => {
  jest.restoreAllMocks()
})

describe('SegmentedControl (iOS and Android)', () => {
  it('radios that a press checks', async () => {
    const onChange = jest.fn()
    await renderWithTheme(
      <SegmentedControl
        accessibilityLabel='View'
        defaultValue='day'
        onChange={onChange}
        options={[
          { label: 'Day', value: 'day' },
          { label: 'Week', value: 'week' },
        ]}
      />,
    )
    expect(screen.getByRole('radio', { name: 'Day' })).toBeChecked()

    await fireEvent.press(screen.getByRole('radio', { name: 'Week' }))

    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked()
    expect(onChange).toHaveBeenCalledWith('week')
  })
})

describe('Tabs (iOS and Android)', () => {
  it('a press selects a tab; hidden panels are out of reach of screen readers but keep their content', async () => {
    await renderWithTheme(
      <Tabs defaultValue='overview'>
        <Tabs.List>
          <Tabs.Tab value='overview' label='Overview' />
          <Tabs.Tab value='billing' label='Billing' />
        </Tabs.List>
        <Tabs.Panel value='overview'>
          <Text>Overview content</Text>
        </Tabs.Panel>
        <Tabs.Panel value='billing'>
          <Text>Billing content</Text>
        </Tabs.Panel>
      </Tabs>,
    )
    expect(screen.getByRole('tab', { name: 'Overview' })).toBeSelected()

    await fireEvent.press(screen.getByRole('tab', { name: 'Billing' }))

    expect(screen.getByRole('tab', { name: 'Billing' })).toBeSelected()
    expect(screen.getByText('Billing content')).toBeTruthy()
    expect(screen.queryByText('Overview content')).toBeNull()
    expect(screen.getByText('Overview content', { includeHiddenElements: true })).toBeTruthy()
  })
})

describe('Accordion (iOS and Android)', () => {
  it('a header press opens its content; closed content is hidden from screen readers', async () => {
    await renderWithTheme(
      <Accordion collapsible>
        <Accordion.Item value='shipping' title='Shipping'>
          <Text>Ships in 2 days.</Text>
        </Accordion.Item>
      </Accordion>,
    )
    // Jest's mock View keeps the decorative chevron in the name; devices hide it (aria-hidden).
    const header = screen.getByRole('button', { name: /^Shipping/ })
    expect(header).toBeCollapsed()
    expect(screen.queryByText('Ships in 2 days.')).toBeNull()

    await fireEvent.press(header)

    expect(header).toBeExpanded()
    expect(screen.getByText('Ships in 2 days.')).toBeTruthy()
  })
})

describe('ListItem (iOS and Android)', () => {
  it('a full URL in href opens with Linking', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true)
    await renderWithTheme(<ListItem title='Docs' href='https://example.com/docs' />)

    await fireEvent.press(screen.getByRole('link', { name: 'Docs' }))

    expect(open).toHaveBeenCalledWith('https://example.com/docs')
  })

  it('with onPress (Expo Router’s <Link asChild>), onPress handles the link instead', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true)
    open.mockClear() // spyOn returns the previous test's spy, with its calls
    const onPress = jest.fn()
    await renderWithTheme(<ListItem title='Settings' href='/settings' onPress={onPress} />)

    await fireEvent.press(screen.getByRole('link', { name: 'Settings' }))

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
  })

  it('selected: VoiceOver and TalkBack say so', async () => {
    await renderWithTheme(<ListItem title='Profile' onPress={() => {}} selected />)
    expect(screen.getByRole('button', { name: 'Profile' })).toBeSelected()
  })
})
