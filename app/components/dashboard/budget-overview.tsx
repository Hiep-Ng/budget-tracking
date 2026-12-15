import { saveBudgetAction } from '@/app/actions/budget'
import { formatVndAmount } from '@/lib/finance'

type BudgetOverviewProps = {
  monthLabel: string
  budgetAmount: number | null
  spentAmount: number
  progressPercent: number
  isOverBudget: boolean
  loadError?: string | null
}

export function BudgetOverview({
  monthLabel,
  budgetAmount,
  spentAmount,
  progressPercent,
  isOverBudget,
  loadError = null,
}: BudgetOverviewProps) {
  const hasBudget = budgetAmount !== null
  // Cap bar width only; progressPercent itself may exceed 100 when overspent.
  const barPercent = hasBudget ? Math.min(100, progressPercent) : 0
  const displayPercent = hasBudget ? progressPercent : 0

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Ngân sách tháng</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Tháng hiện tại: {monthLabel}
      </p>

      {loadError ? (
        <p className="mt-3 text-sm text-red-700">{loadError}</p>
      ) : hasBudget ? (
        <p className="mt-3 text-sm">
          Ngân sách đã thiết lập: {formatVndAmount(budgetAmount)}
        </p>
      ) : (
        <p className="mt-3 text-sm text-neutral-600">
          Chưa thiết lập ngân sách cho tháng này.
        </p>
      )}

      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Tiến độ chi tiêu</span>
          <span className="text-neutral-600">
            {hasBudget
              ? `${formatVndAmount(spentAmount)} / ${formatVndAmount(budgetAmount)}`
              : formatVndAmount(spentAmount)}
          </span>
        </div>

        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={barPercent}
          aria-label="Tiến độ chi tiêu tháng"
        >
          <div
            className={`h-full rounded-full transition-[width] ${
              isOverBudget
                ? 'bg-red-600'
                : barPercent >= 80
                  ? 'bg-amber-500'
                  : 'bg-neutral-900'
            }`}
            style={{ width: `${barPercent}%` }}
          />
        </div>

        <p
          className={`mt-2 text-sm ${
            isOverBudget ? 'text-red-700' : 'text-neutral-600'
          }`}
        >
          {!hasBudget
            ? 'Thiết lập ngân sách để theo dõi tiến độ chi tiêu.'
            : isOverBudget
              ? `Đã vượt ngân sách (${displayPercent}%).`
              : `Đã dùng ${displayPercent}% ngân sách tháng.`}
        </p>
      </div>

      <form action={saveBudgetAction} className="mt-4 flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="amount" className="text-sm font-medium">
            Số tiền ngân sách (VND)
          </label>
          <input
            id="amount"
            name="amount"
            type="text"
            inputMode="numeric"
            required
            autoComplete="off"
            defaultValue={hasBudget ? String(budgetAmount) : ''}
            placeholder="Ví dụ: 10000000"
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-fit rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white"
        >
          Lưu ngân sách
        </button>
      </form>
    </section>
  )
}
