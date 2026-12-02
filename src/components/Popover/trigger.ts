import { cloneElement, type ReactElement, type Ref } from 'react'
import { mergeRefs } from '../Overlay/merge-refs'

type TriggerProps = {
  ref?: Ref<unknown>
  onPress?: (...args: unknown[]) => void
  onLongPress?: (...args: unknown[]) => void
}

/**
 * Makes an element the trigger of a popover, menu or tooltip: it gets a ref
 * (to measure it), the given press handlers (after its own) and the given
 * accessibility props. The element must pass `ref`, `onPress` and the aria-*
 * props to its pressable, as every dazo-ui control does.
 */
export const asTrigger = (
  element: ReactElement,
  ref: Ref<unknown>,
  handlers: { onPress?: () => void; onLongPress?: () => void },
  accessibility: Record<string, unknown> = {},
): ReactElement => {
  const own = element.props as TriggerProps
  return cloneElement(element, {
    ...accessibility,
    ref: mergeRefs(own.ref, ref),
    ...(handlers.onPress && {
      onPress: (...args: unknown[]) => {
        own.onPress?.(...args)
        handlers.onPress?.()
      },
    }),
    ...(handlers.onLongPress && {
      onLongPress: (...args: unknown[]) => {
        own.onLongPress?.(...args)
        handlers.onLongPress?.()
      },
    }),
  } as Record<string, unknown>)
}
