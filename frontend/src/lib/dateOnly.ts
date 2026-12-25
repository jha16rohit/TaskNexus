import type { DateOnly } from '@/types/domain'

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const MS_PER_DAY = 24 * 60 * 60 * 1000

function parseDateOnlyParts(dateOnly: string) {
  const [yearPart, monthPart, dayPart] = dateOnly.split('-')
  return {
    year: Number(yearPart),
    month: Number(monthPart),
    day: Number(dayPart),
  }
}

export function isValidDateOnly(value: unknown): value is DateOnly {
  if (typeof value !== 'string' || !DATE_ONLY_PATTERN.test(value)) return false

  const { year, month, day } = parseDateOnlyParts(value)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

function dateOnlyToUtcMs(dateOnly: DateOnly) {
  const { year, month, day } = parseDateOnlyParts(dateOnly)
  return Date.UTC(year, month - 1, day)
}

export function addDaysToDateOnly(dateOnly: DateOnly, days: number): DateOnly {
  const next = new Date(dateOnlyToUtcMs(dateOnly) + days * MS_PER_DAY)
  return next.toISOString().slice(0, 10)
}

export function daysBetweenDateOnly(from: DateOnly, to: DateOnly) {
  return Math.round((dateOnlyToUtcMs(to) - dateOnlyToUtcMs(from)) / MS_PER_DAY)
}

export function getDateOnlyInTimeZone(date: Date, timeZone: string): DateOnly {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value

  return `${part('year')}-${part('month')}-${part('day')}`
}
