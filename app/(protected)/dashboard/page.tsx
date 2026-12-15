import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { getCurrentMonthBudget } from '@/app/actions/budget'
import { getTransactions } from '@/app/actions/transactions'
import {
  formatBudgetMonthLabel,
  getDaysInMonth,
  getRemainingDaysInMonth,
} from '@/lib/budget'
import {
  computeSpendingOverview,
  sumTransactions,
} from '@/lib/finance'
import {
  BudgetOverview,
  SpendingSummary,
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

  const monthLabel = formatBudgetMonthLabel(budgetResult.monthStart)
  const monthlyBudget =
    budgetResult.ok && budgetResult.budget
      ? budgetResult.budget.amount
      : null
  const totalSpent = sumTransactions(transactionsResult.transactions)
  const overview = computeSpendingOverview({
    monthlyBudget,
    totalSpent,
    daysInMonth: getDaysInMonth(budgetResult.monthStart),
    remainingDays: getRemainingDaysInMonth(budgetResult.monthStart),
  })
  const isOverBudget =
    overview.monthlyBudget !== null &&
    overview.totalSpent > overview.monthlyBudget

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-sm text-neutral-600">Xin chào: {user.name}</p>
        <p className="text-sm text-neutral-600">Mã người dùng: {user.userCode}</p>
        <p className="text-sm text-neutral-600">Vai trò: {user.role}</p>
      </header>

      {successMessage ? (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {successMessage}
        </p>
      ) : null}
      {errorMessage ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {errorMessage}
        </p>
      ) : null}

      <BudgetOverview
        monthLabel={monthLabel}
        budgetAmount={overview.monthlyBudget}
        spentAmount={overview.totalSpent}
        progressPercent={overview.spendingPercentage}
        isOverBudget={isOverBudget}
        loadError={budgetResult.ok ? null : budgetResult.error}
      />

      {!transactionsResult.ok ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {transactionsResult.error}
        </p>
      ) : null}

      <SpendingSummary
        spentAmount={overview.totalSpent}
        remainingAmount={overview.remainingBudget}
        referenceDailyAmount={overview.dailyReferenceBudget}
        safeDailyAmount={overview.safeDailyBudget}
      />

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="text-lg font-semibold">Khoản chi</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Theo dõi sao kê chi tiêu theo tháng, lọc danh mục, thêm và xóa khoản
          chi.
        </p>
        <Link
          href="/expenses"
          className="mt-4 inline-flex rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white"
        >
          Mở trang Chi tiêu
        </Link>
      </section>
    </main>
  )
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: DashboardSearchParams
}) {
  return (
    <Suspense fallback={<p className="px-4 py-6">Đang tải Dashboard...</p>}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  )
}
