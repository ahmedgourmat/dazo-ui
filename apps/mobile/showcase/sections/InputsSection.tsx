import { Combobox, Container, FormField, OtpInput, Slider, Text } from 'dazo-ui'
import { useState } from 'react'
import { ShowcaseSection } from '../components/ShowcaseSection'

const code = `import { Combobox, OtpInput, Slider } from 'dazo-ui'

<Slider label='Volume' value={volume} onChange={setVolume} showValueLabel formatValue={(v) => \`\${v}%\`} />
<Slider range label='Price' defaultValue={[20, 80]} step={5} onSlidingComplete={([min, max]) => search(min, max)} />

// iOS suggests the code from a text message above the keyboard.
<OtpInput length={6} onComplete={verify} />

// Inside an OverlayHost; the list stays above the keyboard.
<Combobox label='Country' options={countries} value={country} onChange={setCountry} />`

const COUNTRIES = [
  'Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'China', 'Colombia', "Côte d'Ivoire",
  'Czechia', 'Denmark', 'Egypt', 'Finland', 'France', 'Germany', 'Greece', 'India', 'Indonesia', 'Ireland', 'Italy',
  'Japan', 'Kenya', 'Mexico', 'Morocco', 'Netherlands', 'New Zealand', 'Nigeria', 'Norway', 'Peru', 'Poland',
  'Portugal', 'Réunion', 'Senegal', 'South Africa', 'South Korea', 'Spain', 'Sweden', 'Switzerland', 'Tunisia',
  'Türkiye', 'United Kingdom', 'United States', 'Uruguay', 'Vietnam',
].map((label) => ({ label, value: label.toLowerCase() }))

const MANY = Array.from({ length: 5000 }, (_, index) => ({ label: `Item ${index + 1}`, value: String(index + 1) }))

export const InputsSection = (): React.JSX.Element => {
  const [volume, setVolume] = useState(40)
  const [searched, setSearched] = useState<[number, number]>([20, 80])
  const [verified, setVerified] = useState<string | null>(null)
  const [country, setCountry] = useState<string | null>('portugal')

  return (
    <ShowcaseSection
      title='Slider, OtpInput, Combobox'
      subtitle='Slider: drag or tap the track; a vertical swipe still scrolls. VoiceOver and TalkBack: swipe up or down on a thumb.'
      codeTitle='inputs.tsx'
      code={code}
    >
      <Container gap='xl'>
        <Slider label='Volume' value={volume} onChange={setVolume} showValueLabel formatValue={(v) => `${v}%`} />
        <Container gap='sm'>
          <Slider
            range
            label='Price'
            defaultValue={[20, 80]}
            step={5}
            showValueLabel
            formatValue={(v) => `$${v}`}
            onSlidingComplete={setSearched}
          />
          <Text variant='caption'>
            Searched when released: ${searched[0]} – ${searched[1]}
          </Text>
        </Container>
        <Container flexDirection='row' gap='xl' height={180}>
          <Slider orientation='vertical' accessibilityLabel='Bass' defaultValue={60} />
          <Slider orientation='vertical' range accessibilityLabel='Band' defaultValue={[25, 75]} size='lg' />
        </Container>

        <FormField label='Verification code' helperText='Paste a whole code, or take the one iOS suggests.'>
          <OtpInput onChange={() => setVerified(null)} onComplete={setVerified} />
        </FormField>
        {verified ? <Text variant='caption'>Verifying {verified}…</Text> : null}
        <OtpInput length={4} secure accessibilityLabel='PIN' size='md' maxWidth={200} />

        <Combobox label='Country' placeholder='Type a country' options={COUNTRIES} value={country} onChange={setCountry} />
        <Combobox label='5,000 items (virtualized)' options={MANY} />
      </Container>
    </ShowcaseSection>
  )
}
