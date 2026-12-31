import { isTransactionNoteWithinLimit } from './input-limits'

export const TRANSACTION_CATEGORIES = [
  'food',
  'transport',
  'shopping',
  'housing',
  'bills',
  'health',
  'entertainment',
  'family',
  'more',
  'other',
] as const

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number]

export const TRANSACTION_CATEGORY_LABELS: Record<TransactionCategory, string> =
  {
    food: 'Ăn uống',
    transport: 'Di chuyển',
    shopping: 'Mua sắm',
    housing: 'Nhà ở',
    bills: 'Hóa đơn',
    health: 'Sức khỏe',
    entertainment: 'Giải trí',
    family: 'Gia đình',
    more: 'Thêm tiền',
    other: 'Khác',
  }

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/** Today's date in Asia/Ho_Chi_Minh as YYYY-MM-DD. */
export function getTodayInVietnam(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date)
}

/**
 * Inclusive start and exclusive end of the current calendar month
 * in Asia/Ho_Chi_Minh, both as YYYY-MM-DD.
 */
export function getCurrentMonthDateRange(date = new Date()): {
  start: string
  endExclusive: string
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date)

  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value

  if (!year || !month) {
    throw new Error('Could not determine current month date range')
  }

  const yearNum = Number(year)
  const monthNum = Number(month)

  const nextMonth = monthNum === 12 ? 1 : monthNum + 1
  const nextYear = monthNum === 12 ? yearNum + 1 : yearNum

  return {
    start: `${year}-${month}-01`,
    endExclusive: `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-01`,
  }
}

export function parseTransactionCategory(
  raw: FormDataEntryValue | null
): TransactionCategory | null {
  const value = String(raw ?? '').trim()

  if (
    (TRANSACTION_CATEGORIES as readonly string[]).includes(value)
  ) {
    return value as TransactionCategory
  }

  return null
}

/** Validates YYYY-MM-DD and that the calendar date exists. */
export function parseTransactionDate(
  raw: FormDataEntryValue | null
): string | null {
  const value = String(raw ?? '').trim()

  if (!DATE_RE.test(value)) {
    return null
  }

  const [yearText, monthText, dayText] = value.split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return null
  }

  const date = new Date(Date.UTC(year, month - 1, day))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return value
}

export type ParseOptionalNoteResult =
  | { ok: true; note: string | null }
  | { ok: false }

export function parseOptionalNote(
  raw: FormDataEntryValue | null
): ParseOptionalNoteResult {
  const value = String(raw ?? '').trim()

  if (value.length === 0) {
    return { ok: true, note: null }
  }

  if (!isTransactionNoteWithinLimit(value)) {
    return { ok: false }
  }

  return { ok: true, note: value }
}

export function parseTransactionId(
  raw: FormDataEntryValue | null
): string | null {
  const value = String(raw ?? '').trim()
  return UUID_RE.test(value) ? value : null
}

export function formatTransactionCategoryLabel(category: string): string {
  if (
    (TRANSACTION_CATEGORIES as readonly string[]).includes(category)
  ) {
    return TRANSACTION_CATEGORY_LABELS[category as TransactionCategory]
  }

  return category
}

export function formatTransactionDateLabel(value: string): string {
  if (!DATE_RE.test(value)) {
    return value
  }

  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

export function formatTransactionClockLabel(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

export function formatTransactionDateTimeLabel(
  createdAt: string,
  transactionDate: string
): string {
  const timeLabel = formatTransactionClockLabel(createdAt)
  const dateLabel = formatTransactionDateLabel(transactionDate)

  return timeLabel ? `${timeLabel} ${dateLabel}` : dateLabel
}

const MONTH_START_RE = /^\d{4}-\d{2}-01$/

/** Validates a YYYY-MM-01 month start value. */
export function parseMonthStart(raw: string | null | undefined): string | null {
  const value = String(raw ?? '').trim()

  if (!MONTH_START_RE.test(value)) {
    return null
  }

  const [yearText, monthText] = value.split('-')
  const year = Number(yearText)
  const month = Number(monthText)

  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    return null
  }

  if (month < 1 || month > 12) {
    return null
  }

  return value
}

/**
 * Inclusive start and exclusive end for a YYYY-MM-01 month value,
 * both as YYYY-MM-DD.
 */
export function getMonthDateRange(monthStart: string): {
  start: string
  endExclusive: string
} {
  const parsed = parseMonthStart(monthStart)

  if (!parsed) {
    throw new Error('Invalid month start')
  }

  const [yearText, monthText] = parsed.split('-')
  const yearNum = Number(yearText)
  const monthNum = Number(monthText)

  const nextMonth = monthNum === 12 ? 1 : monthNum + 1
  const nextYear = monthNum === 12 ? yearNum + 1 : yearNum

  return {
    start: parsed,
    endExclusive: `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-01`,
  }
}

/** Shift a YYYY-MM-01 value by `delta` calendar months. */
export function shiftMonthStart(monthStart: string, delta: number): string {
  const parsed = parseMonthStart(monthStart)

  if (!parsed) {
    throw new Error('Invalid month start')
  }

  const [yearText, monthText] = parsed.split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  const shifted = new Date(Date.UTC(year, month - 1 + delta, 1))

  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-01`
}

/**
 * Three month tabs for the statement page, oldest → newest
 * (two months ago, previous, current) in Asia/Ho_Chi_Minh.
 */
export function getStatementMonthStarts(date = new Date()): [
  string,
  string,
  string,
] {
  const current = getCurrentMonthDateRange(date).start
  return [shiftMonthStart(current, -2), shiftMonthStart(current, -1), current]
}

export function monthStartFromTransactionDate(transactionDate: string): string {
  const parsed = parseTransactionDate(transactionDate)

  if (!parsed) {
    throw new Error('Invalid transaction date')
  }

  return `${parsed.slice(0, 7)}-01`
}

export function parseCategoryFilter(
  raw: string | null | undefined
): TransactionCategory | 'all' {
  const value = String(raw ?? '').trim()

  if (!value || value === 'all') {
    return 'all'
  }

  if ((TRANSACTION_CATEGORIES as readonly string[]).includes(value)) {
    return value as TransactionCategory
  }

  return 'all'
}
