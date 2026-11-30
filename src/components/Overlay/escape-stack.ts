/**
 * Web: the overlays that are open, oldest first: dialogs, sheets, popovers and
 * menus. Only the one on top reacts to Escape and to presses outside it, so a
 * Menu opened inside a Dialog closes first and the Dialog stays.
 */
const stack: string[] = []

export const pushOverlay = (id: string): void => {
  stack.push(id)
}

export const removeOverlay = (id: string): void => {
  const index = stack.indexOf(id)
  if (index !== -1) stack.splice(index, 1)
}

export const isTopOverlay = (id: string): boolean => stack[stack.length - 1] === id
