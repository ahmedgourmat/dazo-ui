import type { JSX } from 'react'
import { VALUE_SIZE } from '../../hooks/field.hooks'
import { useTheme } from '../../providers'
import { FieldSkeleton } from '../Skeleton/field-skeleton'
import type { DatePickerProps } from './date-picker.type'

// Inside <Skeleton loading>: the field's box, as high as with its label.
export const DatePickerSkeleton = (props: DatePickerProps): JSX.Element => {
  const theme = useTheme()
  const size = props.size ?? 'md'
  const withLabel = props.label
    ? 2 * theme.space[1.5] + theme.leading.xs + theme.leading[VALUE_SIZE[size]] + 2 * theme.borderWidth.thin
    : 0
  return <FieldSkeleton props={props} height={Math.max(theme.controlHeight[size], withLabel)} />
}

