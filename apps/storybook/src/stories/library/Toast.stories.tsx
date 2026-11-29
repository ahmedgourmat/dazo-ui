import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Container, Toaster, useToast } from 'dazo-ui'

const meta = {
  title: 'Library/Toast',
  component: Toaster,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    placement: { control: 'inline-radio', options: ['bottom', 'top'] },
    max: { control: { type: 'number', min: 1, max: 6 } },
  },
  args: { placement: 'bottom', max: 3, duration: 5000, children: null },
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

const Buttons = () => {
  const { toast, dismiss } = useToast()
  return (
    <Container flexDirection='row' flexWrap='wrap' gap='sm' padding='lg'>
      <Button label='Success' onPress={() => toast({ title: 'Changes saved', description: 'Your profile is up to date.', tone: 'success' })} />
      <Button label='Error' variant='secondary' onPress={() => toast({ title: "Couldn't upload photo", tone: 'danger', action: { label: 'Retry', onPress: () => {} } })} />
      <Button label='Info' variant='outline' onPress={() => toast({ title: 'New version available', tone: 'info', duration: Infinity })} />
      <Button label='Dismiss all' variant='ghost' onPress={() => dismiss()} />
    </Container>
  )
}

// Toasts live inside their Toaster: here, the story's frame.
export const Playground: Story = {
  render: (args) => (
    <Toaster {...args} style={{ height: 480 }}>
      <Buttons />
    </Toaster>
  ),
}
