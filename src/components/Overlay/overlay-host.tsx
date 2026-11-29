import { useCallback, useMemo, useState, useSyncExternalStore, type JSX, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { useScrollLock } from './modal'
import { OverlayHostContext, type PortalStore } from './overlay.context'

export interface OverlayHostProps {
  /** The screen or page whose overlays (Dialog, Sheet, your own Portals) render in this host. */
  children: ReactNode
  style?: StyleProp<ViewStyle>
  testID?: string
}

/** Renders one portal's current content (iOS and Android). */
const Outlet = ({ store }: { store: PortalStore }): ReactNode =>
  useSyncExternalStore(store.subscribe, store.get, store.get)

// Hides the content behind an open modal overlay from screen readers.
const HIDDEN = {
  'aria-hidden': true,
  importantForAccessibility: 'no-hide-descendants',
  accessibilityElementsHidden: true,
} as const

/**
 * Where overlays render. Wrap the screen or page that shows Dialogs or Sheets:
 * they render in a layer above its content. Place it where you need it, not
 * around the whole app; the nearest OverlayHost wins.
 */
export const OverlayHost = ({ children, style, testID }: OverlayHostProps): JSX.Element => {
  const [layer, setLayer] = useState<unknown>(null)
  const [stores, setStores] = useState<PortalStore[]>([])
  const [modals, setModals] = useState<string[]>([])

  const mount = useCallback((store: PortalStore) => {
    setStores((current) => [...current, store])
    return () => setStores((current) => current.filter((item) => item !== store))
  }, [])
  const setModal = useCallback((id: string, open: boolean) => {
    setModals((current) => (open ? (current.includes(id) ? current : [...current, id]) : current.filter((item) => item !== id)))
  }, [])
  const value = useMemo(() => ({ layer, mount, setModal }), [layer, mount, setModal])

  const modalOpen = modals.length > 0
  useScrollLock(modalOpen)

  return (
    <OverlayHostContext.Provider value={value}>
      <View testID={testID} style={[styles.host, style]}>
        <View style={styles.content} {...(modalOpen ? HIDDEN : null)}>
          {children}
        </View>
        {/* Lets touches through where there is no overlay. */}
        <View ref={setLayer} pointerEvents='box-none' style={StyleSheet.absoluteFill}>
          {stores.map((store) => (
            <Outlet key={store.id} store={store} />
          ))}
        </View>
      </View>
    </OverlayHostContext.Provider>
  )
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
})
