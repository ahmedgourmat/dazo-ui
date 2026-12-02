import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Container, OverlayHost, Tooltip } from 'dazo-ui'

const meta = {
  title: 'Library/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    placement: {
      control: 'select',
      options: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'start', 'end'],
    },
    delay: { control: { type: 'number', min: 0, max: 2000, step: 100 } },
    disabled: { control: 'boolean' },
  },
  args: {
    children: <Button label='Copy' variant='outline' />,
    content: 'Copy the link to this page',
    placement: 'top',
    delay: 500,
    disabled: false,
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

// Hover the button (it shows after `delay`), or focus it with Tab (at once). Escape hides it.
export const Playground: Story = {
  render: (args) => (
    <OverlayHost style={{ height: 240 }}>
      <Container flex={1} alignItems='center' justifyContent='center'>
        <Tooltip {...args} />
      </Container>
    </OverlayHost>
  ),
}

// Move the pointer along the row: after the first, the next ones show without the delay.
export const Toolbar: Story = {
  render: () => (
    <OverlayHost style={{ height: 240 }}>
      <Container flex={1} alignItems='center' justifyContent='center'>
        <Container flexDirection='row' gap='xs'>
          {[
            ['Undo', 'Undo the last change'],
            ['Redo', 'Redo what you undid'],
            ['Bold', 'Bold (Ctrl+B)'],
            ['Italic', 'Italic (Ctrl+I)'],
            ['Link', 'Insert a link'],
          ].map(([label, content]) => (
            <Tooltip key={label} content={content}>
              <Button label={label} variant='ghost' size='sm' />
            </Tooltip>
          ))}
        </Container>
      </Container>
    </OverlayHost>
  ),
}

// A long text wraps at 240 px.
export const LongText: Story = {
  args: {
    content: 'Publishing is turned off until every required field is filled in and the preview has been checked.',
    children: <Button label='Publish' />,
    defaultOpen: true,
  },
  render: (args) => (
    <OverlayHost style={{ height: 260 }}>
      <Container flex={1} alignItems='center' justifyContent='center'>
        <Tooltip {...args} />
      </Container>
    </OverlayHost>
  ),
}
