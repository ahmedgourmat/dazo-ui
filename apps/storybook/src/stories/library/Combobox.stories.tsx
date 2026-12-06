import type { Meta, StoryObj } from '@storybook/react-vite'
import { Combobox, OverlayHost, type ComboboxOption } from 'dazo-ui'
import { useEffect, useState } from 'react'
import { fn } from 'storybook/test'

const countries: ComboboxOption[] = [
  'Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'Côte d’Ivoire', 'Denmark', 'Egypt',
  'Finland', 'France', 'Germany', 'Greece', 'India', 'Ireland', 'Italy', 'Japan', 'Mexico', 'Morocco', 'Netherlands',
  'Norway', 'Peru', 'Portugal', 'Réunion', 'Senegal', 'Spain', 'Sweden', 'Switzerland', 'Türkiye', 'Uruguay',
].map((label) => ({ label, value: label.toLowerCase() }))

const meta = {
  title: 'Library/Combobox',
  component: Combobox,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    allowCustomValue: { control: 'boolean' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  args: {
    label: 'Country',
    placeholder: 'Type a country',
    options: countries,
    size: 'md',
    allowCustomValue: false,
    loading: false,
    disabled: false,
    invalid: false,
    onChange: fn(),
    onInputChange: fn(),
  },
  // The list renders in the nearest OverlayHost: here, the story's frame.
  decorators: [
    (Story) => (
      <OverlayHost style={{ height: 460 }}>
        <div style={{ maxWidth: 360 }}>
          <Story />
        </div>
      </OverlayHost>
    ),
  ],
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

// Type "e": "É" matches too. ArrowDown opens the list, Enter picks, Escape closes then clears.
export const Playground: Story = {}

export const ThousandsOfOptions: Story = {
  args: {
    label: 'Item',
    placeholder: 'Type a number',
    options: Array.from({ length: 10000 }, (_, index) => ({ label: `Item ${index + 1}`, value: String(index + 1) })),
  },
}

export const CustomValues: Story = { args: { label: 'Tag', placeholder: 'Pick or type a new tag', allowCustomValue: true } }

// The server filters: filter={false}, onInputChange starts a (debounced) search, loading shows a spinner.
export const ServerSearch: Story = {
  render: (args) => {
    const [text, setText] = useState('')
    const [results, setResults] = useState<ComboboxOption[]>([])
    const [loading, setLoading] = useState(false)
    useEffect(() => {
      if (!text.trim()) return
      const timer = setTimeout(() => {
        setResults(countries.filter((country) => country.label.toLowerCase().includes(text.toLowerCase())))
        setLoading(false)
      }, 600)
      return () => clearTimeout(timer)
    }, [text])
    return (
      <Combobox
        {...args}
        options={results}
        filter={false}
        loading={loading}
        loadingText='Searching…'
        onInputChange={(next) => {
          setText(next)
          setLoading(Boolean(next.trim()))
        }}
      />
    )
  },
}
