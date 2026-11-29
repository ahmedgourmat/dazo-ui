import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Container, OverlayHost, Sheet, Switch } from 'dazo-ui'

const meta = {
  title: 'Library/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    side: { control: 'inline-radio', options: ['bottom', 'top', 'left', 'right'] },
    dismissible: { control: 'boolean' },
  },
  args: {
    open: false,
    onOpenChange: () => {},
    side: 'bottom',
    title: 'Filters',
    description: 'Narrow down the results',
    dismissible: true,
  },
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

// Change `side` in the controls: the sheet slides in from that edge.
export const Playground: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false)
    return (
      <OverlayHost style={{ height: 560 }}>
        <Button label='Open sheet' onPress={() => setOpen(true)} margin='lg' />
        <Sheet {...args} open={open} onOpenChange={setOpen}>
          <Container gap='md'>
            <Switch label='Only open issues' defaultChecked />
            <Switch label='Assigned to me' />
            <Button label='Apply' fullWidth onPress={() => setOpen(false)} />
          </Container>
        </Sheet>
      </OverlayHost>
    )
  },
}

export const SnapPoints: Story = {
  args: { snapPoints: [0.4, 0.85] },
  render: Playground.render,
}
