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
 * Formula: max(0, dailyReferenceBudget - todaySpent).
 * Returns 0 when either value is invalid.
 */
export function computeTodayRemainingSpendable(
  dailyReferenceBudget: number,
  todaySpent: number
): number {
  if (
    !Number.isFinite(dailyReferenceBudget) ||
    !Number.isFinite(todaySpent)
  ) {
    return 0
  }

  return Math.max(0, dailyReferenceBudget - Math.max(0, todaySpent))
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

/** Aggregate dashboard spending metrics from pure building blocks. */
export function computeSpendingOverview(options: {
  monthlyBudget: number | null
  totalSpent: number
  daysInMonth: number
  remainingDays: number
}): SpendingOverview {
  const totalSpent = Number.isFinite(options.totalSpent)
    ? Math.max(0, options.totalSpent)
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

  const remainingBudget = computeRemainingBudget(monthlyBudget, totalSpent)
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
