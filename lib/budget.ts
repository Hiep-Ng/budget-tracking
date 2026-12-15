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

export function parsePositiveIntegerAmount(
  raw: FormDataEntryValue | null
): number | null {
  const value = String(raw ?? '').trim()

  // Only whole positive integers: no signs, decimals, leading zeros, or empty.
  if (!/^[1-9]\d*$/.test(value)) {
    return null
  }

  if (value.length > 15) {
    return null
  }

  const amount = Number(value)

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return null
  }

  return amount
}
