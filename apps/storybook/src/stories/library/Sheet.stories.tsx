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

// One button per side. Left and right sheets take `size` (their width).
export const Sides: Story = {
  render: (args) => {
    const [side, setSide] = useState<'bottom' | 'top' | 'left' | 'right' | null>(null)
    return (
      <OverlayHost style={{ height: 560 }}>
        <Container flexDirection='row' flexWrap='wrap' gap='sm' padding='lg'>
          {(['bottom', 'top', 'left', 'right'] as const).map((item) => (
            <Button key={item} label={item} variant='outline' onPress={() => setSide(item)} />
          ))}
        </Container>
        <Sheet
          {...args}
          open={side !== null}
          onOpenChange={(open) => !open && setSide(null)}
          side={side ?? 'bottom'}
          title={`From the ${side ?? 'bottom'}`}
          description='Escape, Back or a press on the backdrop closes it.'
        >
          <Button label='Close' fullWidth onPress={() => setSide(null)} />
        </Sheet>
      </OverlayHost>
    )
  },
}

// Backdrop and dragging don't close it; Escape and Back still do.
export const NotDismissible: Story = {
  args: { dismissible: false, title: 'Finish your review', description: 'Save or discard to close.' },
  render: Playground.render,
}
