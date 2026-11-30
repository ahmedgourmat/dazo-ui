import { Button, Container, Popover, Text, useToast } from "dazo-ui";
import { useState } from "react";
import { ShowcaseSection } from "../components/ShowcaseSection";

const code = `import { Button, OverlayHost, Popover, Text } from 'dazo-ui'

// Popovers render in the nearest OverlayHost (they throw without one).
<OverlayHost>
  <Popover trigger={<Button label='Share' />} accessibilityLabel='Share options'>
    <Text>Anyone with the link can view.</Text>
    <Button label='Copy link' size='sm' />
  </Popover>
</OverlayHost>

// Placement: 'bottom-start' (default), 'bottom', 'bottom-end', 'top', 'start', 'end'…
<Popover trigger={<Button label='Above' />} placement='top'>…</Popover>

// Controlled, to close it from inside.
<Popover trigger={…} open={open} onOpenChange={setOpen}>…</Popover>`;

const plans = ["Free", "Starter", "Team", "Business", "Enterprise", "Education", "Non-profit"];

const Panel = ({ title, body }: { title: string; body: string }) => (
  <Container padding="md" gap="xs" style={{ width: 220 }}>
    <Text variant="subtitle">{title}</Text>
    <Text variant="caption">{body}</Text>
  </Container>
);

export const PopoverSection = () => {
  const [account, setAccount] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [plan, setPlan] = useState("Team");
  const { toast } = useToast();

  return (
    <ShowcaseSection
      title="Popover"
      subtitle="Anchored to its trigger: it flips and shifts to stay on screen, and closes on Escape, Back or a press outside."
      codeTitle="popover.tsx"
      code={code}
    >
      <Container gap="lg">
        <Container flexDirection="row" flexWrap="wrap" gap="sm">
          <Popover trigger={<Button label="Share" />} accessibilityLabel="Share options">
            <Container padding="md" gap="sm" style={{ width: 240 }}>
              <Text variant="subtitle">Share</Text>
              <Text variant="caption">Anyone with the link can view.</Text>
              <Button
                label="Copy link"
                size="sm"
                onPress={() => toast({ title: "Link copied", tone: "success" })}
              />
            </Container>
          </Popover>

          <Popover
            trigger={<Button label="Account" variant="secondary" />}
            accessibilityLabel="Account"
            open={account}
            onOpenChange={setAccount}
          >
            <Container padding="md" gap="sm" style={{ width: 220 }}>
              <Text variant="subtitle">Alex Morgan</Text>
              <Text variant="caption">Signed in (controlled popover)</Text>
              <Button
                label="Sign out"
                size="sm"
                variant="outline"
                onPress={() => {
                  setAccount(false);
                  toast({ title: "Signed out" });
                }}
              />
            </Container>
          </Popover>
        </Container>

        <Container gap="xs">
          <Text variant="caption">Placements</Text>
          <Container flexDirection="row" flexWrap="wrap" gap="sm">
            <Popover trigger={<Button label="bottom-end" variant="outline" size="sm" />} placement="bottom-end">
              <Panel title="bottom-end" body="Right edges line up with the trigger." />
            </Popover>
            <Popover trigger={<Button label="bottom" variant="outline" size="sm" />} placement="bottom">
              <Panel title="bottom" body="Centered under the trigger." />
            </Popover>
            <Popover trigger={<Button label="top" variant="outline" size="sm" />} placement="top">
              <Panel title="top" body="Above the trigger; flips below if there's no room." />
            </Popover>
            <Popover trigger={<Button label="end" variant="outline" size="sm" />} placement="end">
              <Panel title="end" body="Beside the trigger; swaps sides in RTL." />
            </Popover>
            <Popover trigger={<Button label="start" variant="outline" size="sm" />} placement="start">
              <Panel title="start" body="On the other side." />
            </Popover>
          </Container>
        </Container>

        <Container gap="xs">
          <Text variant="caption">Matches the trigger's width, with a max height (the list scrolls)</Text>
          <Popover
            trigger={<Button label={`Plan: ${plan}`} variant="outline" fullWidth />}
            accessibilityLabel="Choose a plan"
            matchTriggerWidth
            maxHeight={200}
            open={planOpen}
            onOpenChange={setPlanOpen}
          >
            <Container padding="xs">
              {plans.map((name) => (
                <Button
                  key={name}
                  label={name}
                  variant={name === plan ? "secondary" : "ghost"}
                  fullWidth
                  onPress={() => {
                    setPlan(name);
                    setPlanOpen(false);
                  }}
                />
              ))}
            </Container>
          </Popover>
        </Container>
      </Container>
    </ShowcaseSection>
  );
};
