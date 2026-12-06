import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Container, Dialog, OverlayHost, Portal, Sheet, Text } from 'dazo-ui'

const meta = {
  title: 'Library/OverlayHost',
  component: OverlayHost,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { children: null },
} satisfies Meta<typeof OverlayHost>

export default meta
type Story = StoryObj<typeof meta>

// <Portal> draws your own content in the host's layer. It isn't modal: you position it,
// and the content behind stays usable.
export const PortalBar: Story = {
  render: () => {
    const [dirty, setDirty] = useState(false)
    return (
      <OverlayHost style={{ height: 360 }}>
        <Container flex={1} padding='lg' gap='md'>
          <Text>Edit something to show an unsaved-changes bar at the bottom of the host.</Text>
          <Button label={dirty ? 'Discard edit' : 'Edit the page'} variant='outline' onPress={() => setDirty((d) => !d)} />
        </Container>
        {dirty && (
          <Portal>
            <Container
              position='absolute'
              left={0}
              right={0}
              bottom={0}
              padding='md'
              flexDirection='row'
              alignItems='center'
              justifyContent='space-between'
              backgroundColor='surface'
              borderTopWidth='thin'
              borderColor='border'
            >
              <Text size='sm'>You have unsaved changes.</Text>
              <Button label='Save' size='sm' onPress={() => setDirty(false)} />
            </Container>
          </Portal>
        )}
      </OverlayHost>
    )
  },
}

const PanelWithDialog = ({ name }: { name: string }) => {
  const [open, setOpen] = useState(false)
  return (
    <OverlayHost style={{ flex: 1 }}>
      <Container flex={1} padding='lg' gap='md' borderWidth='thin' borderColor='border'>
        <Text variant='subtitle'>{name}</Text>
        <Button label='Open dialog' onPress={() => setOpen(true)} />
      </Container>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`${name} dialog`}
        description='It covers only this panel: the nearest OverlayHost wins.'
        actions={<Button label='Close' onPress={() => setOpen(false)} />}
      />
    </OverlayHost>
  )
}

// Two hosts side by side: each dialog stays in its own panel.
export const NearestHostWins: Story = {
  render: () => (
    <Container flexDirection='row' gap='md' padding='md' style={{ height: 380 }}>
      <PanelWithDialog name='Left panel' />
      <PanelWithDialog name='Right panel' />
    </Container>
  ),
}

// Overlays stack in the order they open; Escape closes only the top one.
export const Stacking: Story = {
  render: () => {
    const [sheet, setSheet] = useState(false)
    const [confirm, setConfirm] = useState(false)
    return (
      <OverlayHost style={{ height: 520 }}>
        <Container flex={1} padding='lg'>
          <Button label='Open order details' onPress={() => setSheet(true)} />
        </Container>
        <Sheet open={sheet} onOpenChange={setSheet} side='right' title='Order #1024' description='3 items · $96.00'>
          <Container gap='md'>
            <Text>Shipping to 12 Analytical Lane, London.</Text>
            <Button label='Cancel order' variant='outline' onPress={() => setConfirm(true)} />
          </Container>
        </Sheet>
        <Dialog
          open={confirm}
          onOpenChange={setConfirm}
          alert
          size='sm'
          title='Cancel this order?'
          description='Press Escape: only this dialog closes, the sheet stays.'
          actions={
            <>
              <Button label='Keep order' variant='outline' onPress={() => setConfirm(false)} />
              <Button
                label='Cancel order'
                onPress={() => {
                  setConfirm(false)
                  setSheet(false)
                }}
              />
            </>
          }
        />
      </OverlayHost>
    )
  },
}
