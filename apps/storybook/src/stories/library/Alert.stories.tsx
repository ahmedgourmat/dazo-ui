import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Alert, Button, Container } from 'dazo-ui'

const tones = ['neutral', 'info', 'success', 'warning', 'danger'] as const

const meta = {
  title: 'Library/Alert',
  component: Alert,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    tone: { control: 'inline-radio', options: tones },
  },
  args: {
    tone: 'warning',
    title: 'Your trial ends in 3 days',
    description: 'Add a payment method to keep your projects.',
    onDismiss: fn(),
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: (args) => (
    <Container width={480}>
      <Alert {...args} action={<Button label='Add card' size='sm' variant='outline' />} />
    </Container>
  ),
}

export const AllTones: Story = {
  render: () => (
    <Container width={480} gap='sm'>
      {tones.map((tone) => (
        <Alert key={tone} tone={tone} title={`${tone[0].toUpperCase()}${tone.slice(1)} message`} description='A short explanation.' />
      ))}
    </Container>
  ),
}
