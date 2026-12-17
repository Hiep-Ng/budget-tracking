import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { getTransactions } from '@/app/actions/transactions'
import {
  ExpensesView,
  type CategoryFilter,
} from '@/app/components/expenses'
import {
  getStatementMonthStarts,
  getTodayInVietnam,
  parseCategoryFilter,
  parseMonthStart,
} from '@/lib/transactions'

type ExpensesSearchParams = Promise<{
  month?: string | string[]
  category?: string | string[]
  add?: string | string[]
  success?: string | string[]
  error?: string | string[]
}>

const SUCCESS_MESSAGES: Record<string, string> = {
  tx_created: 'Đã thêm khoản chi.',
  tx_updated: 'Đã cập nhật khoản chi.',
  tx_deleted: 'Đã xóa khoản chi.',
}

const ERROR_MESSAGES: Record<string, string> = {
  tx_invalid_amount:
    'Số tiền khoản chi phải là số nguyên dương, không chấp nhận số 0, số âm hoặc số thập phân.',
  tx_invalid_category: 'Danh mục khoản chi không hợp lệ.',
  tx_invalid_date: 'Ngày chi không hợp lệ.',
  tx_invalid_note: 'Ghi chú không được vượt quá 500 ký tự.',
  tx_create_failed: 'Không thể thêm khoản chi. Vui lòng thử lại.',
  tx_update_failed: 'Không thể cập nhật khoản chi. Vui lòng thử lại.',
  tx_delete_failed: 'Không thể xóa khoản chi. Vui lòng thử lại.',
  tx_not_found: 'Không tìm thấy khoản chi hoặc bạn không có quyền thao tác.',
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function resolveSelectedMonth(
  rawMonth: string | undefined,
  monthStarts: [string, string, string]
) {
  const parsed = parseMonthStart(rawMonth)

  if (parsed && monthStarts.includes(parsed)) {
    return parsed
  }

  return monthStarts[2]
}

async function ExpensesContent({
  searchParams,
}: {
  searchParams: ExpensesSearchParams
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const params = await searchParams
  const monthStarts = getStatementMonthStarts()
  const selectedMonth = resolveSelectedMonth(
    readParam(params.month),
    monthStarts
  )
  const initialCategory = parseCategoryFilter(
    readParam(params.category)
  ) as CategoryFilter
  const successMessage = SUCCESS_MESSAGES[readParam(params.success) ?? '']
  const errorMessage = ERROR_MESSAGES[readParam(params.error) ?? '']
  const transactionsResult = await getTransactions(selectedMonth)

  return (
    <main>
      <ExpensesView
        monthStarts={monthStarts}
        selectedMonth={selectedMonth}
        initialCategory={initialCategory}
        transactions={transactionsResult.transactions}
        loadError={transactionsResult.ok ? null : transactionsResult.error}
        successMessage={successMessage ?? null}
        errorMessage={errorMessage ?? null}
        today={getTodayInVietnam()}
        initialAddOpen={readParam(params.add) === '1'}
      />
    </main>
  )
}

export default function ExpensesPage({
  searchParams,
}: {
  searchParams: ExpensesSearchParams
}) {
  return (
    <Suspense fallback={<p className="px-4 py-6">Đang tải sao kê chi tiêu...</p>}>
      <ExpensesContent searchParams={searchParams} />
    </Suspense>
  )
}
