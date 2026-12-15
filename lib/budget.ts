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

export function sumTransactionAmounts(
  amounts: ReadonlyArray<number>
): number {
  let total = 0

  for (const amount of amounts) {
    if (!Number.isFinite(amount)) {
      continue
    }

    total += amount
  }

  return total
}

export type SpendingOverview = {
  budgetAmount: number | null
  spentAmount: number
  remainingAmount: number | null
  referenceDailyAmount: number | null
  safeDailyAmount: number | null
  progressPercent: number
  isOverBudget: boolean
  daysInMonth: number
  daysRemaining: number
}

/**
 * Dashboard spending totals for the current month.
 * - referenceDaily = budget / daysInMonth
 * - safeDaily = remaining / daysRemaining (including today); 0 if overspent
 */
export function computeSpendingOverview(options: {
  budgetAmount: number | null
  spentAmount: number
  monthStart: string
  today?: Date
}): SpendingOverview {
  const daysInMonth = getDaysInMonth(options.monthStart)
  const dayOfMonth = Math.min(
    Math.max(getDayOfMonthInVietnam(options.today), 1),
    daysInMonth
  )
  const daysRemaining = daysInMonth - dayOfMonth + 1
  const spentAmount = Math.max(0, options.spentAmount)
  const budgetAmount = options.budgetAmount

  const remainingAmount =
    budgetAmount === null ? null : budgetAmount - spentAmount

  const referenceDailyAmount =
    budgetAmount === null || daysInMonth <= 0
      ? null
      : Math.floor(budgetAmount / daysInMonth)

  const safeDailyAmount =
    remainingAmount === null
      ? null
      : remainingAmount <= 0
        ? 0
        : Math.floor(remainingAmount / daysRemaining)

  const isOverBudget =
    budgetAmount !== null && spentAmount > budgetAmount

  const progressPercent =
    budgetAmount === null || budgetAmount <= 0
      ? 0
      : Math.min(100, Math.round((spentAmount / budgetAmount) * 100))

  return {
    budgetAmount,
    spentAmount,
    remainingAmount,
    referenceDailyAmount,
    safeDailyAmount,
    progressPercent,
    isOverBudget,
    daysInMonth,
    daysRemaining,
  }
}
