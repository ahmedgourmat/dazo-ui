import type { Meta, StoryObj } from '@storybook/react-vite'
import { DatePicker, FormField } from 'dazo-ui'
import { fn } from 'storybook/test'

const meta = {
  title: 'Library/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  argTypes: {
    mode: { control: 'inline-radio', options: ['date', 'time', 'datetime'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  args: {
    label: 'Check-in',
    mode: 'date',
    size: 'md',
    clearable: true,
    disabled: false,
    invalid: false,
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

// The browser's own input: type the date, or click the field for the calendar.
// onChange gets a local Date (midnight for a date), never a UTC one.
export const Playground: Story = {}

export const FromToday: Story = { args: { minimumDate: new Date() } }

export const DateAndTime: Story = { args: { label: 'Reminder', mode: 'datetime', defaultValue: new Date() } }

export const Time: Story = { args: { label: 'Alarm', mode: 'time' } }

export const InAFormField: Story = {
  render: (args) => (
    <FormField label='Birthday' error='Enter a date in the past' required>
      <DatePicker {...args} label={undefined} maximumDate={new Date()} />
    </FormField>
  ),
}
