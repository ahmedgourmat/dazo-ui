import type { Meta, StoryObj } from '@storybook/react-vite'
import { FormField, OtpInput } from 'dazo-ui'
import { fn } from 'storybook/test'

const meta = {
  title: 'Library/OtpInput',
  component: OtpInput,
  tags: ['autodocs'],
  argTypes: {
    type: { control: 'inline-radio', options: ['numeric', 'text'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    length: { control: { type: 'number', min: 3, max: 8 } },
    secure: { control: 'boolean' },
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    length: 6,
    type: 'numeric',
    size: 'lg',
    secure: false,
    invalid: false,
    disabled: false,
    onChange: fn(),
    onComplete: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 400 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OtpInput>

export default meta
type Story = StoryObj<typeof meta>

// Type, press Backspace, or paste "Your code is 482 913": only the digits are kept.
export const Playground: Story = {}

export const InAFormField: Story = {
  render: (args) => (
    <FormField label='Code from the text message' error='That code has expired'>
      <OtpInput {...args} />
    </FormField>
  ),
}

export const Pin: Story = { args: { length: 4, secure: true, size: 'md', accessibilityLabel: 'PIN' } }

export const LettersAndDigits: Story = { args: { type: 'text', length: 8, accessibilityLabel: 'Recovery code' } }
