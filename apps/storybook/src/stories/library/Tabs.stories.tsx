import type { Meta, StoryObj } from '@storybook/react-vite'
import { Container, Input, Tabs, Text } from 'dazo-ui'
import { fn } from 'storybook/test'

const meta = {
  title: 'Library/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  argTypes: {
    activation: { control: 'inline-radio', options: ['automatic', 'manual'] },
  },
  args: {
    defaultValue: 'overview',
    activation: 'automatic',
    onChange: fn(),
    children: null,
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

// Type in the Overview field, switch tabs and come back: panels stay mounted.
// With the keyboard: Tab to the selected tab, then the arrow keys.
export const Playground: Story = {
  render: (args) => (
    <Tabs {...args}>
      <Tabs.List accessibilityLabel='Project'>
        <Tabs.Tab value='overview' label='Overview' />
        <Tabs.Tab value='issues' label='Issues' badge={12} />
        <Tabs.Tab value='security' label='Security' disabled />
        <Tabs.Tab value='settings' label='Settings' />
      </Tabs.List>
      <Tabs.Panel value='overview'>
        <Container paddingVertical='md' gap='sm'>
          <Text>Overview</Text>
          <Input placeholder='Project name' />
        </Container>
      </Tabs.Panel>
      <Tabs.Panel value='issues'>
        <Container paddingVertical='md'>
          <Text>12 open issues</Text>
        </Container>
      </Tabs.Panel>
      <Tabs.Panel value='security'>
        <Text>Security</Text>
      </Tabs.Panel>
      <Tabs.Panel value='settings'>
        <Container paddingVertical='md'>
          <Text>Settings</Text>
        </Container>
      </Tabs.Panel>
    </Tabs>
  ),
}

const many = ['Overview', 'Issues', 'Pull requests', 'Actions', 'Projects', 'Wiki', 'Security', 'Insights', 'Settings']

// More tabs than fit: the row scrolls, and the selected tab is kept in view.
export const ManyTabs: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <Tabs {...args} defaultValue='Overview'>
        <Tabs.List accessibilityLabel='Repository'>
          {many.map((name) => (
            <Tabs.Tab key={name} value={name} label={name} />
          ))}
        </Tabs.List>
        {many.map((name) => (
          <Tabs.Panel key={name} value={name}>
            <Container paddingVertical='md'>
              <Text>{name}</Text>
            </Container>
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  ),
}

export const FullWidth: Story = {
  render: (args) => (
    <Tabs {...args} defaultValue='login'>
      <Tabs.List accessibilityLabel='Account' fullWidth>
        <Tabs.Tab value='login' label='Log in' />
        <Tabs.Tab value='signup' label='Sign up' />
      </Tabs.List>
      <Tabs.Panel value='login'>
        <Container paddingVertical='md'>
          <Text>Log in form</Text>
        </Container>
      </Tabs.Panel>
      <Tabs.Panel value='signup'>
        <Container paddingVertical='md'>
          <Text>Sign up form</Text>
        </Container>
      </Tabs.Panel>
    </Tabs>
  ),
}
