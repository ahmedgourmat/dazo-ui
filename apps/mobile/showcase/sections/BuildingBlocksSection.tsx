import { Button, Container, FormField, Input, Portal, Skeleton, Switch, Text, useFormField, useSkeleton, useTheme } from 'dazo-ui'
import { useState } from 'react'
import { Pressable, Text as NativeText, View } from 'react-native'
import { ShowcaseSection } from '../components/ShowcaseSection'

const code = `import { FormField, Portal, Skeleton, useFormField, useSkeleton } from 'dazo-ui'
import { Pressable, View } from 'react-native'

// Your own control, wired like a dazo-ui one
function Rating({ value, onChange }) {
  const field = useFormField()   // the FormField around it: label, description, state
  const loading = useSkeleton()  // true inside <Skeleton loading>
  if (loading) return <Skeleton width={160} height={32} />
  return (
    // iOS and Android have no ids to point at: name the group with the field's texts
    <View role="radiogroup" accessibilityLabel={field?.label} accessibilityHint={field?.description}>
      {[1, 2, 3, 4, 5].map((star) => <Pressable role="radio" aria-checked={value === star} … />)}
    </View>
  )
}

// Your own overlay content, drawn in the nearest OverlayHost
{dirty && <Portal><Container position="absolute" left={0} right={0} bottom={0}>…</Container></Portal>}`

const Rating = ({ value, onChange }: { value: number; onChange: (value: number) => void }): React.JSX.Element => {
  const field = useFormField()
  const loading = useSkeleton()
  const theme = useTheme()

  if (loading) return <Skeleton width={5 * 40} height={40} />

  const name = field ? `${field.label}${field.required ? ', required' : ''}` : 'Rating'

  return (
    <View
      role='radiogroup'
      accessibilityLabel={name}
      accessibilityHint={field?.description}
      style={{ flexDirection: 'row', gap: theme.space[1] }}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          role='radio'
          aria-checked={value === star}
          aria-disabled={field?.disabled}
          accessibilityLabel={`${star} star${star > 1 ? 's' : ''}`}
          disabled={field?.disabled}
          onPress={() => onChange(star)}
          hitSlop={4}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', opacity: field?.disabled ? 0.5 : 1 }}
        >
          <NativeText style={{ fontSize: theme.fontSize['2xl'], color: star <= value ? theme.colors.warning : theme.colors.borderStrong }}>
            ★
          </NativeText>
        </Pressable>
      ))}
    </View>
  )
}

export const BuildingBlocksSection = (): React.JSX.Element => {
  const [loading, setLoading] = useState(false)
  const [rating, setRating] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [dirty, setDirty] = useState(false)

  return (
    <ShowcaseSection
      title='Building blocks: useFormField, useSkeleton, Portal'
      subtitle='Wire your own controls to FormField and Skeleton, and draw your own content above the screen.'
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
        <Button label='Send feedback' onPress={() => setSubmitted(true)} />
        <Button label={dirty ? 'Hide unsaved bar' : 'Show unsaved bar (Portal)'} variant='outline' onPress={() => setDirty((d) => !d)} />
      </Container>

      {/* Drawn in the screen's OverlayHost: a bar along the bottom of the screen. */}
      {dirty && (
        <Portal>
          <Container
            position='absolute'
            left={0}
            right={0}
            bottom={0}
            padding='md'
            paddingBottom='xl'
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
