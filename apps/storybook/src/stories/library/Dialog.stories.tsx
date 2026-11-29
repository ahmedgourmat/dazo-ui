import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Dialog, Input, OverlayHost } from 'dazo-ui'

const meta = {
  title: 'Library/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    alert: { control: 'boolean' },
  },
  args: {
    open: false,
    onOpenChange: () => {},
    title: 'Delete project?',
    description: "This project and its files will be deleted. This can't be undone.",
    size: 'md',
    alert: true,
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

// Dialogs render in the OverlayHost around them: here, the story's frame.
export const Playground: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false)
    return (
      <OverlayHost style={{ height: 480 }}>
        <Button label='Open dialog' onPress={() => setOpen(true)} margin='lg' />
        <Dialog
          {...args}
          open={open}
          onOpenChange={setOpen}
          actions={
            <>
              <Button label='Cancel' variant='outline' onPress={() => setOpen(false)} />
              <Button label='Delete' onPress={() => setOpen(false)} />
            </>
          }
        />
      </OverlayHost>
    )
  },
}

export const WithForm: Story = {
  args: { title: 'Rename project', description: 'Choose a name your team will recognize.', alert: false },
  render: (args) => {
    const [open, setOpen] = useState(true)
    return (
      <OverlayHost style={{ height: 480 }}>
        <Button label='Rename' onPress={() => setOpen(true)} margin='lg' />
        <Dialog {...args} open={open} onOpenChange={setOpen} actions={<Button label='Save' onPress={() => setOpen(false)} />}>
          <Input value='Analytical engine' placeholder='Name' />
        </Dialog>
      </OverlayHost>
    )
  },
}
