'use client'

import type { JSX } from 'react'
import { useStyleProps, splitCommonProps } from '../../hooks/style-props.web'
import { mergeCss, toCss, type StyleInput } from '../../styles/css.web'
import { SkeletonBox } from './skeleton-box'

/**
 * The placeholder of a field (Input, Textarea, Select, FileInput): its box,
 * at the height the field would have, with the field's style props.
 */
export const FieldSkeleton = ({ props, height }: { props: object & { style?: StyleInput }; height: number }): JSX.Element => {
  const styleProps = useStyleProps(splitCommonProps(props)[0])

  return <SkeletonBox style={mergeCss({ minHeight: height, borderRadius: 'var(--dz-radius-md)' }, styleProps, toCss(props.style))} />
}
