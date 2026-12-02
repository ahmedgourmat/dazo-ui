/**
 * Web: the overlays that are open, oldest first: dialogs, sheets, popovers,
 * menus and tooltips. Only the one on top reacts to Escape and to presses
 * outside it, so a Menu opened inside a Dialog closes first and the Dialog
 * stays. Tooltips are passive: Escape closes them first, but they never stop
 * the overlay under them from reacting to presses or Tab.
 */
type Entry = { id: string; passive: boolean }
const stack: Entry[] = []

export const pushOverlay = (id: string, passive = false): void => {
  stack.push({ id, passive })
}

export const removeOverlay = (id: string): void => {
  const index = stack.findIndex((entry) => entry.id === id)
  if (index !== -1) stack.splice(index, 1)
}

/** On top of every overlay, tooltips included: it gets Escape. */
export const isTopOverlay = (id: string): boolean => stack[stack.length - 1]?.id === id

/** On top of the overlays you interact with (not tooltips): it gets presses outside and Tab. */
export const isTopInteractive = (id: string): boolean => stack.filter((entry) => !entry.passive).pop()?.id === id
