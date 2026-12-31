import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { getCurrentMonthBudget } from '@/app/actions/budget'
import { getTransactions } from '@/app/actions/transactions'
import {
  formatBudgetMonthLabel,
  formatVietnameseDateLabel,
  getDaysInMonth,
  getRemainingDaysInMonth,
  getVietnameseGreeting,
} from '@/lib/budget'
import {
  buildDailyBudgetCalendar,
  computeSpendingOverview,
  computeTodayRemainingSpendable,
  sumTransactions,
  sumPositiveTransactions,
  sumTransactionsOnDate,
} from '@/lib/finance'
import { getTodayInVietnam } from '@/lib/transactions'
import {
  BudgetOverview,
  DailySpendingCards,
  DashboardHeader,
  RecentTransactions,
  SpendingCalendar,
} from '@/app/components/dashboard'

type DashboardSearchParams = Promise<{
  success?: string | string[]
  error?: string | string[]
}>

const SUCCESS_MESSAGES: Record<string, string> = {
  saved: 'Đã lưu ngân sách tháng hiện tại.',
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid_amount:
    'Số tiền ngân sách phải là số nguyên dương, không chấp nhận số 0, số âm hoặc số thập phân.',
  save_failed: 'Không thể lưu ngân sách. Vui lòng thử lại.',
}

const RECENT_TRANSACTION_LIMIT = 5

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: DashboardSearchParams
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const params = await searchParams
  const successMessage = SUCCESS_MESSAGES[readParam(params.success) ?? '']
  const errorMessage = ERROR_MESSAGES[readParam(params.error) ?? '']
  const [budgetResult, transactionsResult] = await Promise.all([
    getCurrentMonthBudget(),
    getTransactions(),
  ])

  const now = new Date()
  const monthLabel = formatBudgetMonthLabel(budgetResult.monthStart)
  const monthlyBudget =
    budgetResult.ok && budgetResult.budget
      ? budgetResult.budget.amount
      : null
// Chỉ tính giao dịch dương để hiển thị số tiền đã chi
const totalSpent = sumPositiveTransactions(transactionsResult.transactions)

// Tổng thuần dùng để tính số dư, bao gồm cả giao dịch âm
const netTransactionAmount = sumTransactions(transactionsResult.transactions)

const overview = computeSpendingOverview({
  monthlyBudget,
  totalSpent,
  netTransactionAmount,
  daysInMonth: getDaysInMonth(budgetResult.monthStart),
  remainingDays: getRemainingDaysInMonth(budgetResult.monthStart),
})
  const today = getTodayInVietnam(now)
  const todaySpent = sumTransactionsOnDate(
    transactionsResult.transactions,
    today
  )
  const todayRemainingAmount =
    overview.safeDailyBudget === null
      ? null
      : computeTodayRemainingSpendable(overview.safeDailyBudget, todaySpent)
  const isOverBudget =
    overview.monthlyBudget !== null &&
    overview.totalSpent > overview.monthlyBudget
  const recentTransactions = transactionsResult.transactions.slice(
    0,
    RECENT_TRANSACTION_LIMIT
  )
  const calendarDays = buildDailyBudgetCalendar({
    monthStart: budgetResult.monthStart,
    daysInMonth: getDaysInMonth(budgetResult.monthStart),
    today,
    dailyBudget: overview.dailyReferenceBudget,
    transactions: transactionsResult.transactions,
  })

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-section px-page-x py-page-y">
      <DashboardHeader
        greeting={getVietnameseGreeting(now)}
        userName={user.name}
        dateLabel={formatVietnameseDateLabel(now)}
      />

      {successMessage ? (
        <p className="rounded-control bg-secondary/25 px-4 py-3 text-label text-secondary-foreground">
          {successMessage}
        </p>
      ) : null}
      {errorMessage ? (
        <p
          className="rounded-control bg-destructive/15 px-4 py-3 text-label text-destructive"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}

      <BudgetOverview
        monthLabel={monthLabel}
        budgetAmount={overview.monthlyBudget}
        spentAmount={overview.totalSpent}
        remainingAmount={overview.remainingBudget}
        progressPercent={overview.spendingPercentage}
        isOverBudget={isOverBudget}
        loadError={budgetResult.ok ? null : budgetResult.error}
      />

      {!transactionsResult.ok ? (
        <p
          className="rounded-control bg-destructive/15 px-4 py-3 text-label text-destructive"
          role="alert"
        >
          {transactionsResult.error}
        </p>
      ) : null}

      <DailySpendingCards
        todayRemainingAmount={todayRemainingAmount}
        safeDailyAmount={overview.safeDailyBudget}
      />

      <SpendingCalendar
        monthStart={budgetResult.monthStart}
        monthLabel={monthLabel}
        dailyBudget={overview.dailyReferenceBudget}
        days={calendarDays}
      />

      <RecentTransactions transactions={recentTransactions} />
    </main>
  )
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: DashboardSearchParams
}) {
  return (
    <Suspense
      fallback={
        <p className="px-page-x py-page-y text-label text-muted-foreground">
          Đang tải Dashboard...
        </p>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  )
}
