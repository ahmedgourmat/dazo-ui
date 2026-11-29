import {
  Alert,
  Button,
  Container,
  Dialog,
  Sheet,
  Switch,
  useToast,
} from "dazo-ui";
import { useState } from "react";
import { ShowcaseSection } from "../components/ShowcaseSection";

const code = `import { Alert, Dialog, OverlayHost, Sheet, Toaster, useToast } from 'dazo-ui'

// Dialogs and sheets need an OverlayHost around the screen; toasts a Toaster.
<Toaster>
  <OverlayHost>
    <Alert tone='warning' title='Your trial ends in 3 days' />
    <Dialog open={open} onOpenChange={setOpen} title='Delete project?' actions={…} />
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen} side='bottom' title='Filters'>…</Sheet>
  </OverlayHost>
</Toaster>

const { toast } = useToast()
toast({ title: 'Saved', tone: 'success' })`;

export const OverlaysSection = () => {
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState<"bottom" | "right" | null>(null);
  const [trial, setTrial] = useState(true);
  const { toast } = useToast();

  return (
    <ShowcaseSection
      title="Dialog, Sheet, Toast, Alert"
      subtitle="Overlays render in the OverlayHost around this page; toasts in its Toaster."
      codeTitle="overlays.tsx"
      code={code}
    >
      <Container gap="md">
        {trial ? (
          <Alert
            tone="warning"
            title="Your trial ends in 3 days"
            description="Add a payment method to keep your projects."
            action={<Button label="Add card" size="sm" variant="outline" />}
            onDismiss={() => setTrial(false)}
          />
        ) : null}
        <Alert
          tone="danger"
          title="Payment failed"
          description="Your card was declined."
        />
        <Container flexDirection="row" flexWrap="wrap" gap="sm">
          <Button label="Open dialog" onPress={() => setDialog(true)} />
          <Button
            label="Bottom sheet"
            variant="secondary"
            onPress={() => setSheet("bottom")}
          />
          <Button
            label="Right sheet"
            variant="secondary"
            onPress={() => setSheet("right")}
          />
          <Button
            label="Toast"
            variant="outline"
            onPress={() =>
              toast({
                title: "Changes saved",
                description: "Your profile is up to date.",
                tone: "success",
              })
            }
          />
          <Button
            label="Error toast"
            variant="outline"
            onPress={() =>
              toast({
                title: "Couldn't upload photo",
                tone: "danger",
                action: { label: "Retry", onPress: () => {} },
              })
            }
          />
        </Container>
      </Container>

      <Dialog
        open={dialog}
        onOpenChange={setDialog}
        alert
        title="Delete project?"
        description="This project and its files will be deleted. This can't be undone."
        actions={
          <>
            <Button
              label="Cancel"
              variant="outline"
              onPress={() => setDialog(false)}
            />
            <Button
              label="Delete"
              onPress={() => {
                setDialog(false);
                toast({
                  title: "Project deleted",
                  action: { label: "Undo", onPress: () => {} },
                });
              }}
            />
          </>
        }
      />
      <Sheet
        open={sheet !== null}
        onOpenChange={(open) => !open && setSheet(null)}
        side={sheet ?? undefined}
        title="Filters"
        description="Narrow down the results"
        snapPoints={sheet === "bottom" ? [0.5, 0.9] : undefined}
      >
        <Container gap="md">
          <Switch label="Only open issues" defaultChecked />
          <Switch label="Assigned to me" />
          <Button label="Apply" fullWidth onPress={() => setSheet(null)} />
        </Container>
      </Sheet>
    </ShowcaseSection>
  );
};
