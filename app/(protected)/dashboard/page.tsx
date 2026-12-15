import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { logoutAction } from '@/app/actions/auth'
import {
  getCurrentMonthBudget,
  saveBudgetAction,
} from '@/app/actions/budget'
import {
  createTransactionAction,
  getTransactions,
  updateTransactionAction,
} from '@/app/actions/transactions'
import { formatBudgetMonthLabel } from '@/lib/budget'
import {
  TRANSACTION_CATEGORIES,
  TRANSACTION_CATEGORY_LABELS,
  formatTransactionCategoryLabel,
  formatTransactionDateLabel,
  getTodayInVietnam,
} from '@/lib/transactions'
import { DeleteTransactionForm } from './delete-transaction-form'

type DashboardSearchParams = Promise<{
  success?: string | string[]
  error?: string | string[]
  edit?: string | string[]
}>

const SUCCESS_MESSAGES: Record<string, string> = {
  saved: 'Đã lưu ngân sách tháng hiện tại.',
  tx_created: 'Đã thêm khoản chi.',
  tx_updated: 'Đã cập nhật khoản chi.',
  tx_deleted: 'Đã xóa khoản chi.',
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid_amount:
    'Số tiền ngân sách phải là số nguyên dương, không chấp nhận số 0, số âm hoặc số thập phân.',
  save_failed: 'Không thể lưu ngân sách. Vui lòng thử lại.',
  tx_invalid_amount:
    'Số tiền khoản chi phải là số nguyên dương, không chấp nhận số 0, số âm hoặc số thập phân.',
  tx_invalid_category: 'Danh mục khoản chi không hợp lệ.',
  tx_invalid_date: 'Ngày chi không hợp lệ.',
  tx_create_failed: 'Không thể thêm khoản chi. Vui lòng thử lại.',
  tx_update_failed: 'Không thể cập nhật khoản chi. Vui lòng thử lại.',
  tx_delete_failed: 'Không thể xóa khoản chi. Vui lòng thử lại.',
  tx_not_found: 'Không tìm thấy khoản chi hoặc bạn không có quyền thao tác.',
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function formatVnd(amount: number) {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} VND`
}

function CategoryOptions() {
  return (
    <>
      {TRANSACTION_CATEGORIES.map((category) => (
        <option key={category} value={category}>
          {TRANSACTION_CATEGORY_LABELS[category]}
        </option>
      ))}
    </>
  )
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
  const editId = readParam(params.edit)
  const budgetResult = await getCurrentMonthBudget()
  const transactionsResult = await getTransactions()
  const monthLabel = formatBudgetMonthLabel(budgetResult.monthStart)
  const currentAmount =
    budgetResult.ok && budgetResult.budget
      ? budgetResult.budget.amount
      : null
  const today = getTodayInVietnam()
  const editingTransaction =
    editId && transactionsResult.ok
      ? transactionsResult.transactions.find((item) => item.id === editId)
      : undefined

  return (
    <main>
      <h1>Dashboard</h1>

      <p>Xin chào: {user.name}</p>
      <p>Mã người dùng: {user.userCode}</p>
      <p>Vai trò: {user.role}</p>

      {successMessage ? <p>{successMessage}</p> : null}
      {errorMessage ? <p>{errorMessage}</p> : null}

      <section>
        <h2>Ngân sách tháng</h2>
        <p>Tháng hiện tại: {monthLabel}</p>

        {!budgetResult.ok ? (
          <p>{budgetResult.error}</p>
        ) : currentAmount !== null ? (
          <p>Ngân sách đã thiết lập: {formatVnd(currentAmount)}</p>
        ) : (
          <p>Chưa thiết lập ngân sách cho tháng này.</p>
        )}

        <form action={saveBudgetAction}>
          <div>
            <label htmlFor="amount">Số tiền ngân sách (VND)</label>
            <input
              id="amount"
              name="amount"
              type="text"
              inputMode="numeric"
              required
              autoComplete="off"
              defaultValue={currentAmount !== null ? String(currentAmount) : ''}
              placeholder="Ví dụ: 10000000"
            />
          </div>

          <button type="submit">Lưu ngân sách</button>
        </form>
      </section>

      <section>
        <h2>Khoản chi tháng hiện tại</h2>
        <p>Tháng hiện tại: {monthLabel}</p>

        {editingTransaction ? (
          <div>
            <h3>Sửa khoản chi</h3>
            <form action={updateTransactionAction}>
              <input
                type="hidden"
                name="transactionId"
                value={editingTransaction.id}
              />

              <div>
                <label htmlFor="edit-amount">Số tiền (VND)</label>
                <input
                  id="edit-amount"
                  name="amount"
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="off"
                  defaultValue={String(editingTransaction.amount)}
                />
              </div>

              <div>
                <label htmlFor="edit-category">Danh mục</label>
                <select
                  id="edit-category"
                  name="category"
                  required
                  defaultValue={editingTransaction.category}
                >
                  <CategoryOptions />
                </select>
              </div>

              <div>
                <label htmlFor="edit-transaction-date">Ngày chi</label>
                <input
                  id="edit-transaction-date"
                  name="transaction_date"
                  type="date"
                  required
                  defaultValue={editingTransaction.transaction_date}
                />
              </div>

              <div>
                <label htmlFor="edit-note">Ghi chú</label>
                <input
                  id="edit-note"
                  name="note"
                  type="text"
                  autoComplete="off"
                  defaultValue={editingTransaction.note ?? ''}
                />
              </div>

              <button type="submit">Lưu thay đổi</button>
              <Link href="/dashboard">Hủy</Link>
            </form>
          </div>
        ) : (
          <div>
            <h3>Thêm khoản chi</h3>
            <form action={createTransactionAction}>
              <div>
                <label htmlFor="tx-amount">Số tiền (VND)</label>
                <input
                  id="tx-amount"
                  name="amount"
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="off"
                  placeholder="Ví dụ: 50000"
                />
              </div>

              <div>
                <label htmlFor="tx-category">Danh mục</label>
                <select
                  id="tx-category"
                  name="category"
                  required
                  defaultValue="food"
                >
                  <CategoryOptions />
                </select>
              </div>

              <div>
                <label htmlFor="tx-transaction-date">Ngày chi</label>
                <input
                  id="tx-transaction-date"
                  name="transaction_date"
                  type="date"
                  required
                  defaultValue={today}
                />
              </div>

              <div>
                <label htmlFor="tx-note">Ghi chú</label>
                <input
                  id="tx-note"
                  name="note"
                  type="text"
                  autoComplete="off"
                  placeholder="Không bắt buộc"
                />
              </div>

              <button type="submit">Thêm khoản chi</button>
            </form>
          </div>
        )}

        {editId && !editingTransaction ? (
          <p>Không tìm thấy khoản chi cần sửa trong tháng hiện tại.</p>
        ) : null}

        {!transactionsResult.ok ? (
          <p>{transactionsResult.error}</p>
        ) : transactionsResult.transactions.length === 0 ? (
          <p>Chưa có khoản chi nào trong tháng này.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ngày chi</th>
                <th>Danh mục</th>
                <th>Ghi chú</th>
                <th>Số tiền</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {transactionsResult.transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    {formatTransactionDateLabel(transaction.transaction_date)}
                  </td>
                  <td>
                    {formatTransactionCategoryLabel(transaction.category)}
                  </td>
                  <td>{transaction.note ?? ''}</td>
                  <td>{formatVnd(transaction.amount)}</td>
                  <td>
                    <Link href={`/dashboard?edit=${transaction.id}`}>
                      Sửa
                    </Link>
                    <DeleteTransactionForm transactionId={transaction.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <form action={logoutAction}>
        <button type="submit">Đăng xuất</button>
      </form>
    </main>
  )
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: DashboardSearchParams
}) {
  return (
    <Suspense fallback={<p>Đang tải Dashboard...</p>}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  )
}
