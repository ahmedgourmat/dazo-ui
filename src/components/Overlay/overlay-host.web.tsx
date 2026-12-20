'use client'

import { useCallback, useMemo, useState, type JSX, type ReactNode } from 'react'
import { BOX, BaseCss, Css, toCss } from '../../styles/css.web'
import type { DazoStyleProp, DazoViewStyle } from '../../styles/style.types'
import { useScrollLock } from './modal'
import { OverlayHostContext } from './overlay.context'

export interface OverlayHostProps {
  /** The screen or page whose overlays (Dialog, Sheet, your own Portals) render in this host. */
  children: ReactNode
  style?: DazoStyleProp<DazoViewStyle>
  testID?: string
}

// The layer lets clicks through where there is no overlay; the overlays in it take them.
const CSS =
  `:where(.dz-overlay-host){${BOX}flex:1 1 0%}:where(.dz-overlay-content){${BOX}flex:1 1 0%}` +
  `:where(.dz-overlay-layer){${BOX}inset:0;pointer-events:none;position:absolute}` +
  ':where(.dz-overlay-layer>*,.dz-overlay-layer>[data-dz-theme]>*){pointer-events:auto}'

/**
 * Where overlays render. Wrap the screen or page that shows Dialogs or Sheets:
 * they render in a layer above its content. Place it where you need it, not
 * around the whole app; the nearest OverlayHost wins.
 */
export const OverlayHost = ({ children, style, testID }: OverlayHostProps): JSX.Element => {
  const [layer, setLayer] = useState<HTMLDivElement | null>(null)
  const [modals, setModals] = useState<string[]>([])

  // The web portals into the layer element; nothing is mounted through the host.
  const mount = useCallback(() => () => {}, [])
  const setModal = useCallback((id: string, open: boolean) => {
    setModals((current) => (open ? (current.includes(id) ? current : [...current, id]) : current.filter((item) => item !== id)))
  }, [])
  const value = useMemo(() => ({ layer, mount, setModal }), [layer, mount, setModal])

  const modalOpen = modals.length > 0
  useScrollLock(modalOpen)

  return (
    <OverlayHostContext.Provider value={value}>
      <div data-testid={testID} className='dz-overlay-host' style={toCss(style)}>
        <BaseCss />
        <Css id='dz-overlay' css={CSS} />
        {/* Behind an open modal overlay: hidden from screen readers. */}
        <div className='dz-overlay-content' aria-hidden={modalOpen || undefined}>
          {children}
        </div>
        <div ref={setLayer} className='dz-overlay-layer' />
      </div>
    </OverlayHostContext.Provider>
  )
}
