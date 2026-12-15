'use client'

import type { ExpenseTransaction } from '@/app/actions/transactions'
import { deleteTransactionAction } from '@/app/actions/transactions'
import { formatVndAmount } from '@/lib/finance'
import {
  formatTransactionCategoryLabel,
  formatTransactionDateLabel,
} from '@/lib/transactions'
import type { CategoryFilter } from './types'
import { formatCreatedAtLabel } from './utils'

type ExpenseDetailModalProps = {
  transaction: ExpenseTransaction | null
  selectedMonth: string
  category: CategoryFilter
  onClose: () => void
}

export function ExpenseDetailModal({
  transaction,
  selectedMonth,
  category,
  onClose,
}: ExpenseDetailModalProps) {
  if (!transaction) {
    return null
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="view-expense-title"
        className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="view-expense-title" className="text-lg font-semibold">
            Chi tiết khoản chi
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-neutral-600"
          >
            Đóng
          </button>
        </div>

        <dl className="flex flex-col gap-3 text-sm">
          <div>
            <dt className="text-neutral-500">Số tiền</dt>
            <dd className="mt-0.5 text-base font-semibold">
              {formatVndAmount(transaction.amount)}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Danh mục</dt>
            <dd className="mt-0.5">
              {formatTransactionCategoryLabel(transaction.category)}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Ngày chi</dt>
            <dd className="mt-0.5">
              {formatTransactionDateLabel(transaction.transaction_date)}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Thời gian tạo</dt>
            <dd className="mt-0.5">
              {formatCreatedAtLabel(transaction.created_at)}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Ghi chú</dt>
            <dd className="mt-0.5">
              {transaction.note?.trim() ? transaction.note : 'Không có'}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          >
            Đóng
          </button>
          <form
            action={deleteTransactionAction}
            onSubmit={(event) => {
              if (!window.confirm('Bạn có chắc muốn xóa khoản chi này?')) {
                event.preventDefault()
              }
            }}
          >
            <input type="hidden" name="transactionId" value={transaction.id} />
            <input type="hidden" name="returnMonth" value={selectedMonth} />
            <input type="hidden" name="returnCategory" value={category} />
            <button
              type="submit"
              className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white"
            >
              Xóa
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
