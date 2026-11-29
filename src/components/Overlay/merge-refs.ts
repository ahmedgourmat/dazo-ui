import type { Ref, RefCallback } from 'react'

/** One ref callback that sets several refs: e.g. the app's ref and the component's own. */
export const mergeRefs = <T,>(...refs: Array<Ref<T> | undefined>): RefCallback<T> => (node) => {
  for (const ref of refs) {
    if (typeof ref === 'function') ref(node)
    else if (ref) (ref as { current: T | null }).current = node
  }
}
