'use client'

import type { ExpenseTransaction } from '@/app/actions/transactions'
import { formatVndAmount } from '@/lib/finance'
import {
  formatTransactionCategoryLabel,
  formatTransactionDateLabel,
  formatTransactionDateTimeLabel,
} from '@/lib/transactions'
import type { DayGroup } from './types'

type TransactionListProps = {
  dayGroups: DayGroup[]
  onSelectTransaction: (transaction: ExpenseTransaction) => void
}

export function TransactionList({
  dayGroups,
  onSelectTransaction,
}: TransactionListProps) {
  if (dayGroups.length === 0) {
    return (
      <section className="flex flex-col gap-4">
        <div className="rounded-lg border border-dashed border-neutral-300 px-4 py-10 text-center text-sm text-neutral-600">
          Chưa có khoản chi nào trong bộ lọc hiện tại.
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-4">
      {dayGroups.map((group) => (
        <div
          key={group.date}
          className="overflow-hidden rounded-lg border border-neutral-200 bg-white"
        >
          <div className="border-b border-neutral-100 bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-700">
            {formatTransactionDateLabel(group.date)}
          </div>
          <ul>
            {group.items.map((transaction) => {
              const note = transaction.note?.trim() ?? ''
              const categoryLabel = formatTransactionCategoryLabel(
                transaction.category
              )
              const title = note || categoryLabel
              const dateTimeLabel = formatTransactionDateTimeLabel(
                transaction.created_at,
                transaction.transaction_date
              )

              return (
                <li
                  key={transaction.id}
                  className="border-b border-neutral-100 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => onSelectTransaction(transaction)}
                    className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left hover:bg-neutral-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-neutral-900">
                        {title}
                      </p>
                      {note ? (
                        <p className="mt-0.5 truncate text-sm text-neutral-600">
                          {categoryLabel}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-0.5">
                      <p className="whitespace-nowrap text-xs text-neutral-500">
                        {dateTimeLabel}
                      </p>
                      <p className="font-medium text-neutral-900">
                        {formatVndAmount(transaction.amount)}
                      </p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </section>
  )
}
