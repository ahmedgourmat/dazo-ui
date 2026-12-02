import { Button, Container, Menu, Select, Text, Tooltip, useToast } from "dazo-ui";
import { useState } from "react";
import { ShowcaseSection } from "../components/ShowcaseSection";

const code = `import { Button, Menu, OverlayHost, Select, Tooltip } from 'dazo-ui'

// All three render in the nearest OverlayHost.
<Menu trigger={<Button label='More' />} accessibilityLabel='Project actions'>
  <Menu.Item label='Rename' onSelect={rename} />
  <Menu.Item label='Duplicate' shortcut='Ctrl+D' />
  <Menu.Separator />
  <Menu.Item label='Delete' tone='danger' onSelect={remove} />
</Menu>

<Tooltip content='Undo the last change'>
  <Button label='Undo' variant='ghost' />
</Tooltip>

// Inside an OverlayHost, Select opens under the field (arrows, Home/End, typing).
<Select label='Country' options={countries} />`;

const countries = [
  "Algeria", "Argentina", "Australia", "Brazil", "Canada", "Egypt", "France", "Germany",
  "India", "Japan", "Morocco", "Spain", "Tunisia", "United Kingdom", "United States",
].map((name) => ({ label: name, value: name.toLowerCase().replace(/ /g, "-") }));

export const MenuTooltipSection = () => {
  const [country, setCountry] = useState<string | null>(null);
  const { toast } = useToast();

  return (
    <ShowcaseSection
      title="Menu, Tooltip, Select"
      subtitle="Menus and Select move with the arrow keys, Home, End and typing; tooltips show on hover, keyboard focus or a long press."
      codeTitle="menu-tooltip.tsx"
      code={code}
    >
      <Container gap="lg">
        <Container flexDirection="row" flexWrap="wrap" gap="sm" justifyContent="space-between">
          <Menu trigger={<Button label="More actions" variant="outline" />} accessibilityLabel="Project actions">
            <Menu.Item label="Rename" shortcut="F2" onSelect={() => toast({ title: "Rename" })} />
            <Menu.Item label="Duplicate" shortcut="Ctrl+D" onSelect={() => toast({ title: "Duplicated" })} />
            <Menu.Item label="Archive" disabled />
            <Menu.Separator />
            <Menu.Item
              label="Delete"
              tone="danger"
              onSelect={() => toast({ title: "Project deleted", tone: "danger" })}
            />
          </Menu>

          <Menu trigger={<Button label="Sort" variant="ghost" />} placement="bottom-end" accessibilityLabel="Sort by">
            <Menu.Item label="Newest first" onSelect={() => toast({ title: "Newest first" })} />
            <Menu.Item label="Oldest first" onSelect={() => toast({ title: "Oldest first" })} />
            <Menu.Item label="Name" onSelect={() => toast({ title: "By name" })} />
          </Menu>
        </Container>

        <Container gap="xs">
          <Text variant="caption">Tooltips: hover, focus with Tab, or long-press on a phone</Text>
          <Container flexDirection="row" flexWrap="wrap" gap="sm">
            <Tooltip content="Undo the last change">
              <Button label="Undo" variant="secondary" size="sm" />
            </Tooltip>
            <Tooltip content="Redo what you undid">
              <Button label="Redo" variant="secondary" size="sm" />
            </Tooltip>
            <Tooltip content="Shown below, because it was asked to" placement="bottom">
              <Button label="Below" variant="secondary" size="sm" />
            </Tooltip>
            <Tooltip content="You can't publish a draft with errors">
              <Button label="Publish" size="sm" />
            </Tooltip>
          </Container>
        </Container>

        <Select
          label="Country"
          placeholder="Pick a country"
          options={countries}
          value={country}
          onChange={setCountry}
        />
      </Container>
    </ShowcaseSection>
  );
};
