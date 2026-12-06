import type { Meta, StoryObj } from '@storybook/react-vite'
import { Slider, type SliderSingleProps } from 'dazo-ui'
import type { JSX } from 'react'
import { fn } from 'storybook/test'

// Slider's props are a union (one thumb, or `range` with two), which
// Storybook's controls can't type; the controls are for the one-thumb slider,
// and the Range story renders its own.
const OneThumb = Slider as (props: SliderSingleProps) => JSX.Element

const meta = {
  title: 'Library/Slider',
  component: OneThumb,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    showValueLabel: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Volume',
    defaultValue: 40,
    min: 0,
    max: 100,
    step: 1,
    size: 'md',
    showValueLabel: true,
    disabled: false,
    onChange: fn(),
    onSlidingComplete: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OneThumb>

export default meta
type Story = StoryObj<typeof meta>

// Drag the thumb or press the track; focus it with Tab and use the arrow,
// Page Up / Page Down, Home and End keys.
export const Playground: Story = {}

export const Range: Story = {
  render: (args) => (
    <Slider
      range
      label='Price'
      defaultValue={[20, 80]}
      step={5}
      showValueLabel
      formatValue={(v) => `$${v}`}
      size={args.size}
      disabled={args.disabled}
    />
  ),
}

export const Steps: Story = { args: { label: 'Rating', min: 1, max: 5, step: 1, defaultValue: 3 } }

export const Fractions: Story = {
  args: {
    label: 'Opacity',
    min: 0,
    max: 1,
    step: 0.05,
    defaultValue: 0.6,
    formatValue: (v: number) => `${Math.round(v * 100)}%`,
  },
}

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 12 }}>
      <Slider {...args} size='sm' label='sm' />
      <Slider {...args} size='md' label='md' />
      <Slider {...args} size='lg' label='lg' />
      <Slider {...args} size='xl' label='xl' />
    </div>
  ),
}

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, height: 200 }}>
      <Slider orientation='vertical' accessibilityLabel='Bass' defaultValue={60} />
      <Slider orientation='vertical' accessibilityLabel='Treble' defaultValue={35} />
      <Slider orientation='vertical' range accessibilityLabel='Band' defaultValue={[25, 75]} />
    </div>
  ),
}

// The track fills from the right, and the left arrow key increases.
export const RightToLeft: Story = {
  render: (args) => (
    <div dir='rtl'>
      <Slider {...args} />
    </div>
  ),
}
