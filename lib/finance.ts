export type TransactionAmountItem = {
  amount: number
}

export type DatedTransactionAmountItem = TransactionAmountItem & {
  transaction_date: string
}

export type SpendingOverview = {
  monthlyBudget: number | null
  totalSpent: number
  remainingBudget: number | null
  dailyReferenceBudget: number | null
  safeDailyBudget: number | null
  spendingPercentage: number
}

/** Sum transaction amounts. Returns 0 for an empty list. */
export function sumTransactions(
  transactions: ReadonlyArray<TransactionAmountItem>
): number {
  let total = 0

  for (const transaction of transactions) {
    const amount = transaction.amount

    if (!Number.isFinite(amount)) {
      continue
    }

    total += amount
  }

  return total
}

/**
 * Sum transactions whose `transaction_date` equals `date` (YYYY-MM-DD).
 * Returns 0 when nothing matches.
 */
export function sumTransactionsOnDate(
  transactions: ReadonlyArray<DatedTransactionAmountItem>,
  date: string
): number {
  const matched: TransactionAmountItem[] = []

  for (const transaction of transactions) {
    if (transaction.transaction_date === date) {
      matched.push(transaction)
    }
  }

  return sumTransactions(matched)
}

/**
 * Amount still available to spend today.
 * Formula: max(0, safeDailyBudget - todaySpent).
 * Returns 0 when either value is invalid.
 */
export function computeTodayRemainingSpendable(
  safeDailyBudget: number,
  todaySpent: number
): number {
  if (!Number.isFinite(safeDailyBudget) || !Number.isFinite(todaySpent)) {
    return 0
  }

  return Math.max(0, safeDailyBudget - Math.max(0, todaySpent))
}

/** Remaining budget for the month. May be negative when overspent. */
export function computeRemainingBudget(
  monthlyBudget: number,
  totalSpent: number
): number {
  return monthlyBudget - totalSpent
}

/** Floor of monthly budget divided by days in the month. */
export function computeDailyReferenceBudget(
  monthlyBudget: number,
  daysInMonth: number
): number {
  if (daysInMonth <= 0) {
    return 0
  }

  return Math.floor(monthlyBudget / daysInMonth)
}

/**
 * Floor of remaining budget divided by remaining days (including today).
 * Never negative; returns 0 when overspent or remainingDays is invalid.
 */
export function computeSafeDailyBudget(
  remainingBudget: number,
  remainingDays: number
): number {
  if (remainingDays <= 0) {
    return 0
  }

  return Math.max(0, Math.floor(remainingBudget / remainingDays))
}

/**
 * Percent of budget spent. Uncapped (may exceed 100).
 * Returns 0 when budget is invalid or zero.
 */
export function computeSpendingPercentage(
  totalSpent: number,
  monthlyBudget: number
): number {
  if (!Number.isFinite(monthlyBudget) || monthlyBudget <= 0) {
    return 0
  }

  if (!Number.isFinite(totalSpent)) {
    return 0
  }

  return Math.round((totalSpent / monthlyBudget) * 100)
}

export type DayBudgetStatus = 'within' | 'over' | 'future' | 'untracked'

export type DailyBudgetCalendarDay = {
  date: string
  day: number
  spent: number
  status: DayBudgetStatus
  isToday: boolean
}

/**
 * Sum transaction amounts keyed by `transaction_date` (YYYY-MM-DD).
 * Ignores rows with a non-finite amount.
 */
export function sumTransactionsByDate(
  transactions: ReadonlyArray<DatedTransactionAmountItem>
): Map<string, number> {
  const totals = new Map<string, number>()

  for (const transaction of transactions) {
    if (!Number.isFinite(transaction.amount)) {
      continue
    }

    const current = totals.get(transaction.transaction_date) ?? 0
    totals.set(transaction.transaction_date, current + transaction.amount)
  }

  return totals
}

function padDay(day: number): string {
  return String(day).padStart(2, '0')
}

/**
 * Build a daily spending vs daily reference budget calendar for a month.
 * A day is "over" when spent amount is greater than the daily reference budget.
 * Days after `today` with no spending stay unmarked as future.
 */
export function buildDailyBudgetCalendar(options: {
  monthStart: string
  daysInMonth: number
  today: string
  dailyBudget: number | null
  transactions: ReadonlyArray<DatedTransactionAmountItem>
}): DailyBudgetCalendarDay[] {
  const spentByDate = sumTransactionsByDate(options.transactions)
  const days: DailyBudgetCalendarDay[] = []
  const monthPrefix = options.monthStart.slice(0, 8)

  for (let day = 1; day <= options.daysInMonth; day += 1) {
    const date = `${monthPrefix}${padDay(day)}`
    const spent = spentByDate.get(date) ?? 0
    const isToday = date === options.today
    const isFuture = date > options.today
    let status: DayBudgetStatus

    if (options.dailyBudget === null || !Number.isFinite(options.dailyBudget)) {
      status = isFuture && spent === 0 ? 'future' : 'untracked'
    } else if (isFuture && spent === 0) {
      status = 'future'
    } else if (spent > options.dailyBudget) {
      status = 'over'
    } else {
      status = 'within'
    }

    days.push({
      date,
      day,
      spent,
      status,
      isToday,
    })
  }

  return days
}


/** Aggregate dashboard spending metrics from pure building blocks. */
export function computeSpendingOverview(options: {
  monthlyBudget: number | null
  totalSpent: number
  netTransactionAmount: number
  daysInMonth: number
  remainingDays: number
}): SpendingOverview {
  const totalSpent = Number.isFinite(options.totalSpent)
    ? options.totalSpent
    : 0

  const monthlyBudget = options.monthlyBudget

  if (monthlyBudget === null || !Number.isFinite(monthlyBudget)) {
    return {
      monthlyBudget: null,
      totalSpent,
      remainingBudget: null,
      dailyReferenceBudget: null,
      safeDailyBudget: null,
      spendingPercentage: 0,
    }
  }

  const remainingBudget = computeRemainingBudget(
    monthlyBudget,
    options.netTransactionAmount
  )

  const dailyReferenceBudget = computeDailyReferenceBudget(
    monthlyBudget,
    options.daysInMonth
  )

  const safeDailyBudget = computeSafeDailyBudget(
    remainingBudget,
    options.remainingDays
  )

  const spendingPercentage = computeSpendingPercentage(
    totalSpent,
    monthlyBudget
  )

  return {
    monthlyBudget,
    totalSpent,
    remainingBudget,
    dailyReferenceBudget,
    safeDailyBudget,
    spendingPercentage,
  }
}


/** Format amount as Vietnamese currency, e.g. "1.500.000 ₫". */
export function formatVndAmount(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} ₫`
}

/** Sum positive transactions only (actual spending). */
export function sumPositiveTransactions(
  transactions: ReadonlyArray<TransactionAmountItem>
): number {
  let total = 0

  for (const transaction of transactions) {
    if (Number.isFinite(transaction.amount) && transaction.amount > 0) {
      total += transaction.amount
    }
  }

  return total
}
