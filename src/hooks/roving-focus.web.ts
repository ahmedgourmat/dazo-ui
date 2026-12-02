import { useEffect, useMemo, useRef } from 'react'
import { I18nManager } from 'react-native'

export type RovingFocusOptions = {
  /** Which arrow keys move: Up/Down, Left/Right, or both. Default vertical. */
  orientation?: 'vertical' | 'horizontal' | 'both'
  /** Past the last item, go back to the first (and the other way). Default true. */
  loop?: boolean
  /** Typing letters moves to the next item that starts with them. Default true. */
  typeahead?: boolean
  /** The items, as a CSS selector inside the element the props are spread on. */
  itemSelector?: string
  /** Called with the item that just got focus by a key (Tabs select it). */
  onMove?: (item: unknown) => void
}

// The library is built without DOM types, since it also runs on iOS and Android.
type Item = {
  focus: () => void
  getAttribute: (name: string) => string | null
  textContent: string | null
}
type KeyEvent = {
  key: string
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  currentTarget: { querySelectorAll: (selector: string) => ArrayLike<Item> }
  preventDefault: () => void
  stopPropagation: () => void
}

const ITEMS = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],[role="radio"],[role="option"],[role="tab"]'
const activeElement = () => (globalThis as unknown as { document?: { activeElement: unknown } }).document?.activeElement
const nameOf = (item: Item) => (item.getAttribute('aria-label') ?? item.textContent ?? '').trim().toLowerCase()

/**
 * Arrow-key focus between items, the way ARIA menus, radio groups and tab
 * lists work: arrows move to the next or previous item (left and right swap in
 * right-to-left layouts), Home and End to the first and last, and typing
 * letters to the next item whose name starts with them. Disabled items are
 * skipped. Spread the result on the element around the items.
 */
export const useRovingFocus = ({
  orientation = 'vertical',
  loop = true,
  typeahead = true,
  itemSelector = ITEMS,
  onMove,
}: RovingFocusOptions = {}): object => {
  const typed = useRef({ text: '', at: 0 })
  const latestOnMove = useRef(onMove)
  useEffect(() => {
    latestOnMove.current = onMove
  })

  return useMemo(
    () => ({
      onKeyDown: (event: KeyEvent) => {
        const items = Array.from(event.currentTarget.querySelectorAll(itemSelector)).filter(
          (item) => item.getAttribute('aria-disabled') !== 'true',
        )
        if (items.length === 0) return
        const current = items.indexOf(activeElement() as Item)
        const rtl = I18nManager.isRTL
        const vertical = orientation !== 'horizontal'
        const horizontal = orientation !== 'vertical'
        const step = (by: 1 | -1) => {
          const next = current === -1 ? (by === 1 ? 0 : items.length - 1) : current + by
          if (next < 0) return loop ? items.length - 1 : 0
          if (next >= items.length) return loop ? 0 : items.length - 1
          return next
        }

        let target: number | null = null
        switch (event.key) {
          case 'ArrowDown':
            if (vertical) target = step(1)
            break
          case 'ArrowUp':
            if (vertical) target = step(-1)
            break
          case 'ArrowRight':
            if (horizontal) target = step(rtl ? -1 : 1)
            break
          case 'ArrowLeft':
            if (horizontal) target = step(rtl ? 1 : -1)
            break
          case 'Home':
            target = 0
            break
          case 'End':
            target = items.length - 1
            break
          default: {
            const printable = event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey
            if (!typeahead || !printable) return
            const now = Date.now()
            const text = (now - typed.current.at < 500 ? typed.current.text : '') + event.key.toLowerCase()
            // A space only types when it continues a name ("New f…"); alone it activates the item.
            if (text === ' ') return
            typed.current = { text, at: now }
            // Pressing the same letter again cycles through the items starting with it.
            const repeated = [...text].every((char) => char === text[0])
            const search = repeated ? text[0] : text
            const start = repeated || current === -1 ? current + 1 : current
            const ordered = [...items.slice(start), ...items.slice(0, start)]
            const match = ordered.find((item) => nameOf(item).startsWith(search))
            if (match) target = items.indexOf(match)
            else if (!repeated) return
          }
        }
        if (target === null) return
        event.preventDefault() // no page scroll
        event.stopPropagation()
        items[target].focus()
        latestOnMove.current?.(items[target])
      },
    }),
    [orientation, loop, typeahead, itemSelector],
  )
}
