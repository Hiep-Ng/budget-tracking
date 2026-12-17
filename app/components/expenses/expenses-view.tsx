'use client'

import { useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { ExpenseTransaction } from '@/app/actions/transactions'
import { sumTransactions } from '@/lib/finance'
import { AddExpenseModal } from './add-expense-modal'
import { CategoryFilterTabs } from './category-filter-tabs'
import { ExpenseDetailModal } from './expense-detail-modal'
import { MonthTabs } from './month-tabs'
import { StatementSummary } from './statement-summary'
import { TransactionList } from './transaction-list'
import type { CategoryFilter } from './types'
import { groupTransactionsByDate } from './utils'

type ExpensesViewProps = {
  monthStarts: [string, string, string]
  selectedMonth: string
  initialCategory: CategoryFilter
  transactions: ExpenseTransaction[]
  loadError: string | null
  successMessage: string | null
  errorMessage: string | null
  today: string
  initialAddOpen?: boolean
}

export function ExpensesView({
  monthStarts,
  selectedMonth,
  initialCategory,
  transactions,
  loadError,
  successMessage,
  errorMessage,
  today,
  initialAddOpen = false,
}: ExpensesViewProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [category, setCategory] = useState<CategoryFilter>(initialCategory)
  const [prevInitialCategory, setPrevInitialCategory] =
    useState<CategoryFilter>(initialCategory)
  const [addOpen, setAddOpen] = useState(initialAddOpen)
  const [prevInitialAddOpen, setPrevInitialAddOpen] = useState(initialAddOpen)
  const [selectedTransaction, setSelectedTransaction] =
    useState<ExpenseTransaction | null>(null)
  const [prevSuccessMessage, setPrevSuccessMessage] = useState(successMessage)

  // Adjust local filters when the URL-driven category from the server changes.
  if (initialCategory !== prevInitialCategory) {
    setPrevInitialCategory(initialCategory)
    setCategory(initialCategory)
  }

  if (initialAddOpen !== prevInitialAddOpen) {
    setPrevInitialAddOpen(initialAddOpen)
    if (initialAddOpen) {
      setAddOpen(true)
    }
  }

  // Close modals after a successful create/update/delete redirect.
  if (successMessage !== prevSuccessMessage) {
    setPrevSuccessMessage(successMessage)
    if (successMessage) {
      setAddOpen(false)
      setSelectedTransaction(null)
    }
  }

  const filteredTransactions = useMemo(() => {
    if (category === 'all') {
      return transactions
    }

    return transactions.filter((item) => item.category === category)
  }, [transactions, category])

  const totalAmount = useMemo(
    () => sumTransactions(filteredTransactions),
    [filteredTransactions]
  )

  const dayGroups = useMemo(
    () => groupTransactionsByDate(filteredTransactions),
    [filteredTransactions]
  )

  function selectMonth(monthStart: string) {
    if (monthStart === selectedMonth) {
      return
    }

    const params = new URLSearchParams()
    params.set('month', monthStart)

    if (category !== 'all') {
      params.set('category', category)
    }

    router.push(`/expenses?${params.toString()}`, { scroll: false })
  }

  function closeAddModal() {
    setAddOpen(false)

    if (searchParams.get('add') !== '1') {
      return
    }

    const params = new URLSearchParams(searchParams.toString())
    params.delete('add')
    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Chi tiêu</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Sao kê khoản chi theo tháng
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white"
        >
          + Thêm khoản chi
        </button>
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
      {loadError ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {loadError}
        </p>
      ) : null}

      <MonthTabs
        monthStarts={monthStarts}
        selectedMonth={selectedMonth}
        onSelectMonth={selectMonth}
      />

      <CategoryFilterTabs
        selectedCategory={category}
        onSelectCategory={setCategory}
      />

      <StatementSummary
        totalAmount={totalAmount}
        transactionCount={filteredTransactions.length}
      />

      <TransactionList
        dayGroups={dayGroups}
        onSelectTransaction={setSelectedTransaction}
      />

      <AddExpenseModal
        open={addOpen}
        selectedMonth={selectedMonth}
        category={category}
        today={today}
        onClose={closeAddModal}
      />

      <ExpenseDetailModal
        transaction={selectedTransaction}
        selectedMonth={selectedMonth}
        category={category}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  )
}
