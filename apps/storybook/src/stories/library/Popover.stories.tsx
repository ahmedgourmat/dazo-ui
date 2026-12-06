import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Container, Divider, OverlayHost, Popover, Text } from 'dazo-ui'

const placements = [
  'bottom-start', 'bottom', 'bottom-end',
  'top-start', 'top', 'top-end',
  'start-start', 'start', 'start-end',
  'end-start', 'end', 'end-end',
] as const

const meta = {
  title: 'Library/Popover',
  component: Popover,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    placement: { control: 'select', options: placements },
    offset: { control: { type: 'number', min: 0, max: 32 } },
    matchTriggerWidth: { control: 'boolean' },
    maxHeight: { control: { type: 'number', min: 80, max: 400 } },
  },
  args: {
    trigger: <Button label='Share' variant='outline' />,
    children: null,
    placement: 'bottom-start',
    offset: 6,
    matchTriggerWidth: false,
    accessibilityLabel: 'Share options',
  },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

const ShareContent = () => (
  <Container padding='md' gap='sm' style={{ width: 240 }}>
    <Text variant='subtitle'>Share this project</Text>
    <Text variant='caption'>Anyone with the link can view it.</Text>
    <Button label='Copy link' size='sm' fullWidth />
  </Container>
)

// Popovers render in the nearest OverlayHost: here, the story's frame.
// Change `placement` in the controls; it flips when there's no room.
export const Playground: Story = {
  render: (args) => (
    <OverlayHost style={{ height: 420 }}>
      <Container flex={1} alignItems='center' justifyContent='center'>
        <Popover {...args}>
          <ShareContent />
        </Popover>
      </Container>
    </OverlayHost>
  ),
}

// Every placement around the same kind of trigger.
export const Placements: Story = {
  render: () => (
    <OverlayHost style={{ height: 560 }}>
      <Container flex={1} padding='xl' alignItems='center' justifyContent='center'>
        <Container flexDirection='row' flexWrap='wrap' gap='md' justifyContent='center' style={{ maxWidth: 560 }}>
          {placements.map((placement) => (
            <Popover
              key={placement}
              trigger={<Button label={placement} size='sm' variant='outline' />}
              placement={placement}
              accessibilityLabel={`Popover at ${placement}`}
            >
              <Container padding='sm'>
                <Text size='sm'>{placement}</Text>
              </Container>
            </Popover>
          ))}
        </Container>
      </Container>
    </OverlayHost>
  ),
}

// Triggers against each edge: the panel flips and shifts to stay inside the host.
export const NearTheEdges: Story = {
  render: () => (
    <OverlayHost style={{ height: 420 }}>
      <Container flex={1} padding='sm' justifyContent='space-between'>
        <Container flexDirection='row' justifyContent='space-between'>
          <Popover trigger={<Button label='Top left' size='sm' />} placement='top-start' accessibilityLabel='Top left'>
            <ShareContent />
          </Popover>
          <Popover trigger={<Button label='Top right' size='sm' />} placement='top-end' accessibilityLabel='Top right'>
            <ShareContent />
          </Popover>
        </Container>
        <Container flexDirection='row' justifyContent='space-between'>
          <Popover trigger={<Button label='Bottom left' size='sm' />} accessibilityLabel='Bottom left'>
            <ShareContent />
          </Popover>
          <Popover trigger={<Button label='Bottom right' size='sm' />} placement='bottom-end' accessibilityLabel='Bottom right'>
            <ShareContent />
          </Popover>
        </Container>
      </Container>
    </OverlayHost>
  ),
}

const plans = ['Free', 'Starter', 'Team', 'Business', 'Enterprise', 'Education', 'Non-profit']

// Controlled, to close it from inside after a choice. matchTriggerWidth + maxHeight make a picker.
export const Controlled: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    const [plan, setPlan] = useState('Team')
    return (
      <OverlayHost style={{ height: 420 }}>
        <Container flex={1} padding='xl' alignItems='center'>
          <Popover
            trigger={<Button label={`Plan: ${plan}`} variant='outline' />}
            open={open}
            onOpenChange={setOpen}
            matchTriggerWidth
            maxHeight={200}
            accessibilityLabel='Choose a plan'
          >
            <Container paddingVertical='xs'>
              {plans.map((item) => (
                <Button
                  key={item}
                  label={item === plan ? `${item} ✓` : item}
                  variant='ghost'
                  fullWidth
                  onPress={() => {
                    setPlan(item)
                    setOpen(false)
                  }}
                />
              ))}
            </Container>
          </Popover>
        </Container>
      </OverlayHost>
    )
  },
}

// Starts open without being controlled.
export const DefaultOpen: Story = {
  render: () => (
    <OverlayHost style={{ height: 320 }}>
      <Container flex={1} padding='xl'>
        <Popover trigger={<Button label='Account' variant='secondary' />} defaultOpen accessibilityLabel='Account'>
          <Container padding='md' gap='sm' style={{ width: 220 }}>
            <Text variant='subtitle'>Ada Lovelace</Text>
            <Text variant='caption'>ada@example.com</Text>
            <Divider />
            <Button label='Sign out' size='sm' variant='outline' fullWidth />
          </Container>
        </Popover>
      </Container>
    </OverlayHost>
  ),
}
