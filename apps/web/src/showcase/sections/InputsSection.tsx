import { Combobox, Container, DatePicker, FormField, OtpInput, Slider, Text } from "dazo-ui";
import { useState } from "react";
import { ShowcaseSection } from "../components/ShowcaseSection";

const code = `import { Combobox, DatePicker, OtpInput, Slider } from 'dazo-ui'

<Slider label='Volume' value={volume} onChange={setVolume} showValueLabel formatValue={(v) => \`\${v}%\`} />
<Slider range label='Price' defaultValue={[20, 80]} step={5} onSlidingComplete={([min, max]) => search(min, max)} />

<OtpInput length={6} onComplete={verify} />

// Inside an OverlayHost. Thousands of options: the list is virtualized.
<Combobox label='Country' options={countries} value={country} onChange={setCountry} />

// The browser's own date input on the web; on iOS and Android pass
// picker={communityDateTimePicker(DateTimePicker)}.
<DatePicker label='Check-in' value={date} onChange={setDate} minimumDate={new Date()} />`;

const COUNTRIES = [
  "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile", "China", "Colombia", "Côte d'Ivoire",
  "Czechia", "Denmark", "Egypt", "Finland", "France", "Germany", "Greece", "India", "Indonesia", "Ireland", "Italy",
  "Japan", "Kenya", "Mexico", "Morocco", "Netherlands", "New Zealand", "Nigeria", "Norway", "Peru", "Poland",
  "Portugal", "Réunion", "Senegal", "South Africa", "South Korea", "Spain", "Sweden", "Switzerland", "Tunisia",
  "Türkiye", "United Kingdom", "United States", "Uruguay", "Vietnam",
].map((label) => ({ label, value: label.toLowerCase() }));

const MANY = Array.from({ length: 5000 }, (_, index) => ({ label: `Item ${index + 1}`, value: String(index + 1) }));

export const InputsSection = () => {
  const [volume, setVolume] = useState(40);
  const [searched, setSearched] = useState<[number, number]>([20, 80]);
  const [code6, setCode6] = useState("");
  const [verified, setVerified] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>("portugal");
  const [checkIn, setCheckIn] = useState<Date | null>(null);

  return (
    <ShowcaseSection
      title="Slider, OtpInput, Combobox, DatePicker"
      subtitle="Advanced inputs. Slider: drag, press the track, or the arrow, Page and Home / End keys. Combobox: type, arrows, Enter; focus stays in the field."
      codeTitle="inputs.tsx"
      code={code}
    >
      <Container gap="xl">
        <Slider label="Volume" value={volume} onChange={setVolume} showValueLabel formatValue={(v) => `${v}%`} />
        <Container gap="sm">
          <Slider
            range
            label="Price"
            defaultValue={[20, 80]}
            step={5}
            showValueLabel
            formatValue={(v) => `$${v}`}
            onSlidingComplete={setSearched}
          />
          <Text variant="caption">
            Searched when released: ${searched[0]} – ${searched[1]}
          </Text>
        </Container>
        <Slider label="Opacity" min={0} max={1} step={0.05} defaultValue={0.6} size="sm" showValueLabel />
        <Container flexDirection="row" gap="xl" height={180}>
          <Slider orientation="vertical" accessibilityLabel="Bass" defaultValue={60} />
          <Slider orientation="vertical" accessibilityLabel="Treble" defaultValue={35} />
          <Slider orientation="vertical" range accessibilityLabel="Band" defaultValue={[25, 75]} size="lg" />
        </Container>

        <FormField label="Verification code" helperText="Paste a whole code, or let the browser fill it in.">
          <OtpInput
            value={code6}
            onChange={(next) => {
              setCode6(next);
              setVerified(null);
            }}
            onComplete={setVerified}
            maxWidth={360}
          />
        </FormField>
        {verified ? <Text variant="caption">Verifying {verified}…</Text> : null}
        <OtpInput length={4} secure accessibilityLabel="PIN" size="md" maxWidth={200} />

        <Combobox label="Country" placeholder="Type a country" options={COUNTRIES} value={country} onChange={setCountry} />
        <Text variant="caption">Chosen: {country ?? "nothing"}</Text>
        <Combobox label="5,000 items (virtualized)" options={MANY} />
        <Combobox label="Tags" placeholder="Pick or type a new one" options={COUNTRIES.slice(0, 8)} allowCustomValue />

        <DatePicker label="Check-in" value={checkIn} onChange={setCheckIn} minimumDate={new Date()} clearable />
        <DatePicker label="Reminder" mode="datetime" defaultValue={new Date()} />
        <DatePicker label="Alarm" mode="time" />
      </Container>
    </ShowcaseSection>
  );
};
