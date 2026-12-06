import type { Meta, StoryObj } from '@storybook/react-vite'
import { Accordion, Text } from 'dazo-ui'
import { fn } from 'storybook/test'

const meta = {
  title: 'Library/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: {
    defaultValue: 'shipping',
    collapsible: true,
    onChange: fn(),
    children: null,
  },
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

const items = (
  <>
    <Accordion.Item value='shipping' title='Shipping' description='Times and costs'>
      <Text>Orders ship within 2 business days. Shipping is free over $50.</Text>
    </Accordion.Item>
    <Accordion.Item value='returns' title='Returns'>
      <Text>You have 30 days to return an item in its original packaging.</Text>
    </Accordion.Item>
    <Accordion.Item value='legacy' title='Legacy plans' disabled>
      <Text>No longer sold.</Text>
    </Accordion.Item>
    <Accordion.Item value='warranty' title='Warranty'>
      <Text>Every product comes with a two-year warranty.</Text>
    </Accordion.Item>
  </>
)

// One item open at a time; `collapsible` lets the open one close.
export const Single: Story = {
  render: (args) => <Accordion {...args}>{items}</Accordion>,
}

// Not collapsible: once one is open, one always stays open.
export const AlwaysOneOpen: Story = {
  args: { collapsible: false },
  render: (args) => <Accordion {...args}>{items}</Accordion>,
}

// Any number open.
export const Multiple: Story = {
  render: () => (
    <Accordion type='multiple' defaultValue={['shipping', 'returns']}>
      {items}
    </Accordion>
  ),
}
