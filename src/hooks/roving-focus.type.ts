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
