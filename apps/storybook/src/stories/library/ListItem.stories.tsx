import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar, Badge, ListGroup, ListItem, Skeleton, Switch } from 'dazo-ui'
import { fn } from 'storybook/test'

const meta = {
  title: 'Library/ListItem',
  component: ListItem,
  tags: ['autodocs'],
  argTypes: {
    trailing: { control: 'text' },
    disabled: { control: 'boolean' },
    selected: { control: 'boolean' },
  },
  args: {
    title: 'Alex Morgan',
    description: 'alex@example.com',
    trailing: 'chevron',
    disabled: false,
    selected: false,
    onPress: fn(),
  },
} satisfies Meta<typeof ListItem>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: (args) => <ListItem {...args} leading={<Avatar name={args.title} />} />,
}

// A settings screen: pressable rows, a row with its own Switch, a value, and a link.
export const SettingsGroup: Story = {
  render: () => (
    <div style={{ maxWidth: 420, display: 'grid', gap: 24 }}>
      <ListGroup title='Account' footer='Changes apply to every device you’re signed in on.'>
        <ListItem title='Profile' description='Name, photo' leading={<Avatar name='Alex Morgan' />} trailing='chevron' onPress={fn()} />
        <ListItem title='Notifications' trailing={<Switch accessibilityLabel='Notifications' defaultChecked />} />
        <ListItem title='Plan' trailing={<Badge tone='success'>Pro</Badge>} />
        <ListItem title='Language' trailing='English' onPress={fn()} />
      </ListGroup>
      <ListGroup title='Help'>
        <ListItem title='Documentation' href='https://github.com/ahmedgourmat/dazo-ui' hrefAttrs={{ target: '_blank', rel: 'noopener' }} trailing='chevron' />
        <ListItem title='Delete account' disabled onPress={fn()} />
      </ListGroup>
    </div>
  ),
}

// Inside <Skeleton loading>: the leading circle and the text lines.
export const Loading: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <Skeleton loading>
        <ListGroup>
          <ListItem title='Alex Morgan' description='alex@example.com' leading={<Avatar name='Alex Morgan' />} />
          <ListItem title='Sam Lee' description='sam@example.com' leading={<Avatar name='Sam Lee' />} />
        </ListGroup>
      </Skeleton>
    </div>
  ),
}
