'use client'

import { useMemo, type JSX, type Ref } from 'react'
import { useStyleProps } from '../../hooks/style-props.web'
import { useTheme } from '../../providers'
import { BaseCss, mergeCss, toCss } from '../../styles/css.web'
import { SkeletonBox } from './skeleton-box'
import { SkeletonContext } from './skeleton.context'
import type { SkeletonProps } from './skeleton.type'

/**
 * Two uses:
 *
 * - **Wrapper:** `<Skeleton loading={isLoading}>…your screen…</Skeleton>`.
 *   While loading, every dazo-ui component inside draws a placeholder in its
 *   own size and shape, and screen readers hear one "Loading".
 * - **Block:** `<Skeleton width={120} height={16} />`, `<Skeleton circle size={40} />`
 *   or `<Skeleton lines={3} />`, for content that isn't a dazo-ui component.
 */
export const Skeleton = ({
  ref,
  testID,
  children,
  loading = true,
  label = 'Loading',
  circle = false,
  size = 40,
  lines,
  textSize = 'base',
  style,
  className,
  ...commonProps
}: SkeletonProps): JSX.Element => {
  const theme = useTheme()
  const styleProps = useStyleProps(commonProps)
  const wrapper = children !== undefined
  // Placeholders pulse with CSS on the web, so there is no shared pulse.
  const state = useMemo(() => ({ loading, pulse: null }), [loading])
  const divRef = ref as Ref<HTMLDivElement>

  if (wrapper) {
    return (
      <div
        ref={divRef}
        data-testid={testID}
        className={className ?? 'dz-box'}
        // While loading the placeholders are hidden from screen readers; this
        // one element tells them the content is on its way.
        {...(loading ? { role: 'progressbar', 'aria-label': label, 'aria-busy': true } : null)}
        style={mergeCss(styleProps, toCss(style))}
      >
        <BaseCss />
        <SkeletonContext.Provider value={state}>{children}</SkeletonContext.Provider>
      </div>
    )
  }

  if (lines !== undefined) {
    // Bars as high as the text, spaced like its lines; the last one shorter.
    const fontSize = theme.fontSize[textSize]
    const gap = theme.leading[textSize] - fontSize
    return (
      <div
        ref={divRef}
        data-testid={testID}
        aria-hidden
        className={className ?? 'dz-box'}
        style={mergeCss({ gap, alignSelf: 'stretch' }, styleProps, toCss(style))}
      >
        <BaseCss />
        {Array.from({ length: Math.max(1, lines) }, (_, index) => (
          <SkeletonBox
            key={index}
            style={{
              height: fontSize,
              width: index === lines - 1 && lines > 1 ? '60%' : '100%',
              borderRadius: 'var(--dz-radius-sm)',
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <SkeletonBox
      ref={divRef}
      testID={testID}
      className={className}
      style={[
        circle
          ? { width: size, height: size, borderRadius: size / 2, alignSelf: 'flex-start' }
          : { height: 16, borderRadius: 'var(--dz-radius-sm)', alignSelf: 'stretch' },
        styleProps,
        toCss(style),
      ]}
    />
  )
}
