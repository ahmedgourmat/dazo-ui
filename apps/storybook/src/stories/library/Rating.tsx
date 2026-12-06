import { Skeleton, useFormField, useSkeleton, useTheme } from 'dazo-ui'

type RatingProps = {
  value: number
  onChange: (value: number) => void
}

/**
 * A control that isn't part of dazo-ui, built the way your own would be:
 * - useFormField() connects it to the FormField around it (label, description, invalid, required, disabled);
 * - useSkeleton() draws a placeholder of the same size inside <Skeleton loading>.
 * Storybook runs on the web, so it uses plain elements and aria-* props.
 */
export const Rating = ({ value, onChange }: RatingProps) => {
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
            opacity: field?.disabled ? 0.5 : 1,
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
