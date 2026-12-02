import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Container, Menu, OverlayHost } from 'dazo-ui'
import { fn } from 'storybook/test'

const meta = {
  title: 'Library/Menu',
  component: Menu,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    placement: {
      control: 'select',
      options: ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'top-end', 'start', 'end'],
    },
    offset: { control: { type: 'number', min: 0, max: 32 } },
  },
  args: {
    trigger: <Button label='More actions' variant='outline' />,
    children: null,
    placement: 'bottom-start',
    offset: 4,
    accessibilityLabel: 'Project actions',
    onOpenChange: fn(),
  },
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

// Open it, then use the arrow keys, Home, End, or type a letter. Escape, Tab or a click outside closes it.
export const Playground: Story = {
  render: (args) => (
    <OverlayHost style={{ height: 360 }}>
      <Container flex={1} alignItems='center' padding='xl'>
        <Menu {...args}>
          <Menu.Item label='Rename' shortcut='F2' onSelect={fn()} />
          <Menu.Item label='Duplicate' shortcut='Ctrl+D' onSelect={fn()} />
          <Menu.Item label='Archive' disabled />
          <Menu.Separator />
          <Menu.Item label='Delete' tone='danger' onSelect={fn()} />
        </Menu>
      </Container>
    </OverlayHost>
  ),
}

// closeOnSelect={false}: the menu stays open after the choice.
export const KeepOpen: Story = {
  render: (args) => (
    <OverlayHost style={{ height: 300 }}>
      <Container flex={1} alignItems='center' padding='xl'>
        <Menu {...args} trigger={<Button label='Zoom' variant='secondary' />} accessibilityLabel='Zoom'>
          <Menu.Item label='Zoom in' shortcut='+' closeOnSelect={false} onSelect={fn()} />
          <Menu.Item label='Zoom out' shortcut='-' closeOnSelect={false} onSelect={fn()} />
          <Menu.Separator />
          <Menu.Item label='Reset' onSelect={fn()} />
        </Menu>
      </Container>
    </OverlayHost>
  ),
}

// A trigger at the right edge: bottom-end keeps the menu under it.
export const AtTheEnd: Story = {
  render: (args) => (
    <OverlayHost style={{ height: 300 }}>
      <Container flex={1} alignItems='flex-end' padding='md'>
        <Menu {...args} trigger={<Button label='Sort' variant='ghost' />} placement='bottom-end' accessibilityLabel='Sort by'>
          <Menu.Item label='Newest first' onSelect={fn()} />
          <Menu.Item label='Oldest first' onSelect={fn()} />
          <Menu.Item label='Name' onSelect={fn()} />
        </Menu>
      </Container>
    </OverlayHost>
  ),
}
