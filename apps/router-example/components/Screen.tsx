import { Container, OverlayHost, Toaster } from 'dazo-ui'
import type { ReactNode } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

/**
 * Every screen's own Toaster and OverlayHost (edge case 7, tab bar and safe
 * area). A host covers the area of what it wraps: here the screen between the
 * header and the tab bar, so sheets and toasts never sit under the tab bar.
 * Screens without a tab bar pass `bottomInset` to keep toasts above the home
 * indicator. When the screen unmounts (navigating away), its overlays go with
 * it (edge case 4).
 */
export function Screen({ children, bottomInset = false }: { children: ReactNode; bottomInset?: boolean }) {
  const insets = useSafeAreaInsets()
  return (
    <Toaster offset={bottomInset ? insets.bottom + 16 : 16}>
      <OverlayHost>
        <Container scrollable backgroundColor='background' padding='md' paddingBottom='xxl' gap='lg'>
          {children}
        </Container>
      </OverlayHost>
    </Toaster>
  )
}
