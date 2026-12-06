import { Button, Container, FormField, Input, Portal, Skeleton, Switch, Text, useFormField, useSkeleton, useTheme } from 'dazo-ui'
import { useState } from 'react'
import { ShowcaseSection } from '../components/ShowcaseSection'

const code = `import { FormField, Portal, Skeleton, useFormField, useSkeleton } from 'dazo-ui'

// Your own control, wired like a dazo-ui one
function Rating({ value, onChange }) {
  const field = useFormField()   // label/description ids and state of the FormField around it
  const loading = useSkeleton()  // true inside <Skeleton loading>
  if (loading) return <Skeleton width={160} height={32} />
  return (
    <div role="radiogroup" aria-labelledby={field?.labelId} aria-describedby={field?.descriptionId}>
      {[1, 2, 3, 4, 5].map((star) => <button role="radio" aria-checked={value === star} … />)}
    </div>
  )
}

<Skeleton loading={loading}>
  <FormField label="How was your order?" error={error} required>
    <Rating value={rating} onChange={setRating} />
  </FormField>
</Skeleton>

// Your own overlay content, drawn in the nearest OverlayHost (not modal: position it yourself)
{dirty && (
  <Portal>
    <Container position="absolute" left={0} right={0} bottom={0} padding="md">…</Container>
  </Portal>
)}`

// Web-only showcase, so the custom control uses plain elements and aria-* props.
const Rating = ({ value, onChange }: { value: number; onChange: (value: number) => void }) => {
  const field = useFormField()
  const loading = useSkeleton()
  const theme = useTheme()

  if (loading) return <Skeleton width={5 * 32} height={32} />

  return (
    <div
      role='radiogroup'
      aria-labelledby={field?.labelId}
      aria-describedby={field?.description ? field.descriptionId : undefined}
      aria-invalid={field?.invalid || undefined}
      aria-required={field?.required || undefined}
      style={{ display: 'flex', gap: theme.space[1] }}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type='button'
          role='radio'
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          disabled={field?.disabled}
          onClick={() => onChange(star)}
          style={{
            width: 32,
            height: 32,
            padding: 0,
            border: 'none',
            background: 'none',
            cursor: field?.disabled ? 'not-allowed' : 'pointer',
            fontSize: theme.fontSize['2xl'],
            lineHeight: 1,
            color: star <= value ? theme.colors.warning : theme.colors.borderStrong,
          }}
        >
          ★
        </button>
      ))}
    </div>
  )
}

export const BuildingBlocksSection = () => {
  const [loading, setLoading] = useState(false)
  const [rating, setRating] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [dirty, setDirty] = useState(false)

  return (
    <ShowcaseSection
      title='Building blocks: useFormField, useSkeleton, Portal'
      subtitle='Wire your own controls to FormField and Skeleton, and draw your own content above the page.'
      codeTitle='building-blocks.tsx'
      code={code}
    >
      <Container gap='md'>
        <Switch label='Show as loading (useSkeleton)' checked={loading} onChange={setLoading} />
        <Skeleton loading={loading}>
          <Container gap='md'>
            <FormField
              label='How was your order?'
              helperText='One star is bad, five is great.'
              error={submitted && rating === 0 ? 'Pick a rating to continue' : undefined}
              required
            >
              <Rating value={rating} onChange={setRating} />
            </FormField>
            <FormField label='Comment'>
              <Input placeholder='What went well?' />
            </FormField>
          </Container>
        </Skeleton>
        <Container flexDirection='row' flexWrap='wrap' gap='sm'>
          <Button label='Send feedback' onPress={() => setSubmitted(true)} />
          <Button label={dirty ? 'Hide unsaved bar' : 'Show unsaved bar (Portal)'} variant='outline' onPress={() => setDirty((d) => !d)} />
        </Container>
      </Container>

      {/* Drawn in the page's OverlayHost: a bar along the bottom of the screen. */}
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
    </ShowcaseSection>
  )
}
