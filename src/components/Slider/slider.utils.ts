/** Digits after the decimal point: 0.1 → 1, 1e-7 → 7. */
const decimals = (value: number): number => {
  const text = String(value)
  const exponent = text.indexOf('e-')
  if (exponent >= 0) return Number(text.slice(exponent + 2))
  const point = text.indexOf('.')
  return point < 0 ? 0 : text.length - point - 1
}

/**
 * The nearest allowed value: `min` plus a whole number of steps, inside
 * [min, max]. As in HTML's range input, `max` itself is out of reach when the
 * steps don't land on it (0–10 by 3: 0, 3, 6, 9). Rounded to the step's
 * decimals, so 0.1 + 0.2 gives 0.3.
 */
export const snapToStep = (value: number, min: number, max: number, step: number): number => {
  if (!(max > min) || Number.isNaN(value)) return min
  const clamped = Math.min(Math.max(value, min), max)
  const steps = Math.min(Math.round((clamped - min) / step), Math.floor((max - min) / step + 1e-9))
  return Number((min + steps * step).toFixed(Math.max(decimals(step), decimals(min))))
}

/** Where a value sits along the track, from 0 (min) to 1 (max). */
export const valueToFraction = (value: number, min: number, max: number): number =>
  max > min ? Math.min(Math.max((value - min) / (max - min), 0), 1) : 0

/** The value at a point along the track (0 to 1), before snapping. */
export const fractionToValue = (fraction: number, min: number, max: number): number =>
  min + Math.min(Math.max(fraction, 0), 1) * (max - min)

/** Page Up / Page Down: about a tenth of the range, a whole number of steps. */
export const pageStep = (min: number, max: number, step: number): number =>
  Math.max(1, Math.round((max - min) / step / 10)) * step

/**
 * The thumb a press at `value` moves: the nearest. When the two thumbs are
 * together, the one on the side of the press, so they can be pulled apart.
 */
export const nearestThumb = (values: readonly number[], value: number): number => {
  if (values.length < 2) return 0
  const [low, high] = values
  if (value > high) return 1
  if (value < low) return 0
  return value - low <= high - value ? (low === high ? 1 : 0) : 1
}
