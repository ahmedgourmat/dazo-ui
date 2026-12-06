import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Avatar, Badge, Button, Container, FormField, Input, Skeleton, Switch, Text } from 'dazo-ui'
import { Rating } from './Rating'

const meta = {
  title: 'Library/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    loading: { control: 'boolean' },
  },
  args: { loading: true },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

// Toggle `loading` in the controls: the real content appears in the same place.
export const Wrapper: Story = {
  render: (args) => (
    <Skeleton {...args}>
      <Container gap='md' width={360}>
        <Container flexDirection='row' gap='sm' alignItems='center'>
          <Avatar name='Ada Lovelace' size='lg' />
          <Container gap='xs'>
            <Text variant='subtitle'>Ada Lovelace</Text>
            <Text variant='caption'>ada@analytical.engine</Text>
          </Container>
        </Container>
        <Badge tone='success'>Active</Badge>
        <Input value='Ada Lovelace' placeholder='Name' />
        <Switch label='Email notifications' defaultChecked />
        <Button label='Save changes' />
      </Container>
    </Skeleton>
  ),
}

export const Blocks: Story = {
  render: () => (
    <Container gap='md' width={320}>
      <Skeleton circle size={48} />
      <Skeleton width={160} height={20} />
      <Skeleton lines={3} />
    </Container>
  ),
}

// Your own component: useSkeleton() is true inside <Skeleton loading>, so it can draw
// a placeholder of its own size, next to the dazo-ui components that do it for you.
export const CustomComponent: Story = {
  render: () => {
    const [loading, setLoading] = useState(true)
    const [rating, setRating] = useState(4)
    return (
      <Container gap='md' width={360}>
        <Switch label='Loading' checked={loading} onChange={setLoading} />
        <Skeleton loading={loading}>
          <Container gap='md'>
            <FormField label='Your rating'>
              <Rating value={rating} onChange={setRating} />
            </FormField>
            <Input value='Fast delivery, well packed.' placeholder='Comment' />
            <Button label='Update review' />
          </Container>
        </Skeleton>
      </Container>
    )
  },
}
