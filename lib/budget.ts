/** First day of the current month in Asia/Ho_Chi_Minh, as YYYY-MM-01. */
export function getCurrentMonthStart(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date)

  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value

  if (!year || !month) {
    throw new Error('Could not determine current month')
  }

  return `${year}-${month}-01`
}

/** Display label for a YYYY-MM-01 month value, e.g. "Tháng 12/2026". */
export function formatBudgetMonthLabel(monthStart: string): string {
  const [year, month] = monthStart.split('-')

  if (!year || !month) {
    return monthStart
  }

  return `Tháng ${Number(month)}/${year}`
}

export function parseIntegerAmount(
  raw: FormDataEntryValue | null
): number | null {
  const value = String(raw ?? '').trim()

  // Whole non-zero integers, positive or negative.
  // No decimals, leading zeros, or empty values.
  if (!/^-?[1-9]\d*$/.test(value)) {
    return null
  }

  // Keep the existing 15-digit limit, excluding the minus sign.
  const digits = value.startsWith('-') ? value.slice(1) : value

  if (digits.length > 15) {
    return null
  }

  const amount = Number(value)

  if (!Number.isSafeInteger(amount) || amount === 0) {
    return null
  }

  return amount
}

/** Calendar days in a YYYY-MM-01 month. */
export function getDaysInMonth(monthStart: string): number {
  const [yearText, monthText] = monthStart.split('-')
  const year = Number(yearText)
  const month = Number(monthText)

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    throw new Error('Invalid month start')
  }

  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** Day of month (1–31) in Asia/Ho_Chi_Minh. */
export function getDayOfMonthInVietnam(date = new Date()): number {
  const day = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: 'numeric',
    }).format(date)
  )

  if (!Number.isInteger(day) || day < 1) {
    throw new Error('Could not determine day of month')
  }

  return day
}

/** Hour of day (0–23) in Asia/Ho_Chi_Minh. */
export function getHourInVietnam(date = new Date()): number {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(date)
  )

  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Could not determine hour of day')
  }

  return hour
}

/** Friendly greeting based on the current hour in Asia/Ho_Chi_Minh. */
export function getVietnameseGreeting(date = new Date()): string {
  const hour = getHourInVietnam(date)

  if (hour >= 5 && hour < 12) {
    return 'Chào buổi sáng!'
  }

  if (hour >= 12 && hour < 18) {
    return 'Chào buổi chiều!'
  }

  return 'Chào buổi tối!'
}

/** Display label for today, e.g. "thứ Tư, 16 tháng 12, 2026". */
export function formatVietnameseDateLabel(date = new Date()): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/**
 * Monday-first weekday index for a YYYY-MM-DD date.
 * Monday = 0, Sunday = 6. Returns null when the date is invalid.
 */
export function getMondayFirstWeekday(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)

  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return null
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day))

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null
  }

  const weekday = utcDate.getUTCDay()
  return weekday === 0 ? 6 : weekday - 1
}

/** Leading empty cells before day 1 of a YYYY-MM-01 month, Monday-first. */
export function getMonthCalendarOffset(monthStart: string): number {
  const offset = getMondayFirstWeekday(monthStart)

  if (offset === null) {
    throw new Error('Invalid month start')
  }

  return offset
}

/** Remaining calendar days in the month, including today (Asia/Ho_Chi_Minh). */
export function getRemainingDaysInMonth(
  monthStart: string,
  today: Date = new Date()
): number {
  const daysInMonth = getDaysInMonth(monthStart)
  const dayOfMonth = Math.min(
    Math.max(getDayOfMonthInVietnam(today), 1),
    daysInMonth
  )

  return daysInMonth - dayOfMonth + 1
}
