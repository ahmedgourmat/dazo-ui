import type { Meta, StoryObj } from '@storybook/react-vite'
import { SegmentedControl } from 'dazo-ui'
import { fn } from 'storybook/test'

const meta = {
  title: 'Library/SegmentedControl',
  component: SegmentedControl,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    fullWidth: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    accessibilityLabel: 'Period',
    defaultValue: 'week',
    size: 'md',
    fullWidth: false,
    disabled: false,
    onChange: fn(),
    options: [
      { label: 'Day', value: 'day' },
      { label: 'Week', value: 'week' },
      { label: 'Month', value: 'month' },
      { label: 'Year', value: 'year' },
    ],
  },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

// Click a segment, or focus it with Tab and use the arrow keys: the thumb slides.
export const Playground: Story = {}

export const FullWidth: Story = { args: { fullWidth: true } }

export const WithADisabledOption: Story = {
  args: {
    options: [
      { label: 'List', value: 'list' },
      { label: 'Board', value: 'board' },
      { label: 'Timeline', value: 'timeline', disabled: true },
    ],
    defaultValue: 'list',
  },
}

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 12 }}>
      <SegmentedControl {...args} size='sm' />
      <SegmentedControl {...args} size='md' />
      <SegmentedControl {...args} size='lg' />
    </div>
  ),
}
