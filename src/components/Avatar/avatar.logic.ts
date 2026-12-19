/** The side of each size, in pixels. */
export const SIZES = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 } as const

/**
 * The first letter of the first and last word, upper-cased: "Ada Lovelace" → "AL",
 * "Plato" → "P". Array.from keeps letters made of two UTF-16 units whole.
 */
export const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  const first = Array.from(words[0])[0]
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : ''
  return `${first}${last}`.toLocaleUpperCase()
}
