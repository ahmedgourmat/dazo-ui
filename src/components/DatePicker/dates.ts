export type DatePickerMode = 'date' | 'time' | 'datetime'

const pad = (value: number, size = 2): string => String(value).padStart(size, '0')

const valid = (date: Date | null | undefined): date is Date => date instanceof Date && !Number.isNaN(date.getTime())

/**
 * The value an `<input type="date | time | datetime-local">` takes, in local
 * time: '2026-12-05', '09:30', '2026-12-05T09:30'. Empty for no date.
 */
export const toInputValue = (date: Date | null | undefined, mode: DatePickerMode): string => {
  if (!valid(date)) return ''
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`
  return mode === 'date' ? day : mode === 'time' ? time : `${day}T${time}`
}

/**
 * An input's value as a local date, or null when it is empty or incomplete.
 * Never `new Date('2026-12-05')`: that is midnight UTC, which is still
 * December 4th in New York. A time alone goes on `base`'s day (or today's).
 */
export const fromInputValue = (text: string, mode: DatePickerMode, base: Date | null): Date | null => {
  const day = /^(\d{4,})-(\d{2})-(\d{2})/.exec(text)
  const time = /(?:^|T)(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(text)
  if ((mode !== 'time' && !day) || (mode !== 'date' && !time)) return null
  const date = new Date(valid(base) ? base.getTime() : Date.now())
  if (day) {
    // setFullYear, not the Date constructor, which reads years below 100 as 19xx.
    date.setFullYear(Number(day[1]), Number(day[2]) - 1, Number(day[3]))
  }
  if (time) date.setHours(Number(time[1]), Number(time[2]), Number(time[3] ?? 0), 0)
  else date.setHours(0, 0, 0, 0)
  return valid(date) ? date : null
}

/** The part of a date that counts for the mode: the day for 'date', the minute otherwise. */
const key = (date: Date, mode: DatePickerMode): number =>
  mode === 'date'
    ? new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
    : Math.floor(date.getTime() / 60000)

/**
 * Inside [min, max]: for 'date' by the day, so a minimum of "now" still
 * allows today. Outside, it becomes the bound.
 */
export const clampDate = (date: Date, mode: DatePickerMode, min?: Date, max?: Date): Date => {
  if (valid(min) && key(date, mode) < key(min, mode)) return new Date(min)
  if (valid(max) && key(date, mode) > key(max, mode)) return new Date(max)
  return date
}

/** Whether two dates are the same for the mode (or both empty). */
export const sameDate = (a: Date | null, b: Date | null, mode: DatePickerMode): boolean =>
  a === null || b === null ? a === b : key(a, mode) === key(b, mode) && (mode === 'date' || a.getHours() === b.getHours())

/** `date`'s day with `time`'s hours and minutes. */
export const withTime = (date: Date, time: Date): Date => {
  const result = new Date(date)
  result.setHours(time.getHours(), time.getMinutes(), 0, 0)
  return result
}

const formatters = new Map<string, Intl.DateTimeFormat>()

/**
 * The date as shown in the field, in the user's language (or `locale`).
 * Formatters are cached: creating one is slow, especially on Android.
 */
export const formatDate = (
  date: Date,
  mode: DatePickerMode,
  locale?: string,
  options?: Intl.DateTimeFormatOptions,
): string => {
  const resolved: Intl.DateTimeFormatOptions =
    options ??
    (mode === 'date' ? { dateStyle: 'medium' } : mode === 'time' ? { timeStyle: 'short' } : { dateStyle: 'medium', timeStyle: 'short' })
  const cacheKey = `${locale ?? ''}|${JSON.stringify(resolved)}`
  let formatter = formatters.get(cacheKey)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, resolved)
    formatters.set(cacheKey, formatter)
  }
  return formatter.format(date)
}
