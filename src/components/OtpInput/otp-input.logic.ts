/**
 * Only the characters a code can have, at most `length`: pasting "Code:
 * 123 456" gives "123456". Letters are shown in capitals.
 */
export const cleanCode = (text: string, type: 'numeric' | 'text', length: number): string =>
  (type === 'numeric' ? text.replace(/\D/g, '') : text.replace(/[^\da-z]/gi, '').toUpperCase()).slice(0, length)

/** The text in each cell size. */
export const CELL_TEXT = { sm: 'base', md: 'lg', lg: 'xl', xl: '2xl' } as const
