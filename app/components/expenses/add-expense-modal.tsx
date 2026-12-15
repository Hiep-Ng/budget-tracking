'use client'

import { createTransactionAction } from '@/app/actions/transactions'
import { CategoryOptions } from './category-options'
import type { CategoryFilter } from './types'

type AddExpenseModalProps = {
  open: boolean
  selectedMonth: string
  category: CategoryFilter
  today: string
  onClose: () => void
}

export function AddExpenseModal({
  open,
  selectedMonth,
  category,
  today,
  onClose,
}: AddExpenseModalProps) {
  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-expense-title"
        className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="add-expense-title" className="text-lg font-semibold">
            Thêm khoản chi
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-neutral-600"
          >
            Đóng
          </button>
        </div>

        <form action={createTransactionAction} className="flex flex-col gap-3">
          <input type="hidden" name="returnMonth" value={selectedMonth} />
          <input type="hidden" name="returnCategory" value={category} />

          <div className="flex flex-col gap-1">
            <label htmlFor="tx-amount" className="text-sm font-medium">
              Số tiền (VND)
            </label>
            <input
              id="tx-amount"
              name="amount"
              type="text"
              inputMode="numeric"
              required
              autoComplete="off"
              placeholder="Ví dụ: 50000"
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="tx-category" className="text-sm font-medium">
              Danh mục
            </label>
            <select
              id="tx-category"
              name="category"
              required
              defaultValue={category === 'all' ? 'food' : category}
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
            >
              <CategoryOptions />
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="tx-transaction-date"
              className="text-sm font-medium"
            >
              Ngày chi
            </label>
            <input
              id="tx-transaction-date"
              name="transaction_date"
              type="date"
              required
              defaultValue={today}
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="tx-note" className="text-sm font-medium">
              Ghi chú
            </label>
            <input
              id="tx-note"
              name="note"
              type="text"
              autoComplete="off"
              placeholder="Không bắt buộc"
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white"
            >
              Lưu khoản chi
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
