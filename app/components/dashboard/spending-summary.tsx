import { formatVndAmount } from '@/lib/transactions'

type SpendingSummaryProps = {
  spentAmount: number
  remainingAmount: number | null
  referenceDailyAmount: number | null
  safeDailyAmount: number | null
}

function MetricCard({
  label,
  value,
  tone = 'default',
}: {
  label: string
  value: string
  tone?: 'default' | 'danger' | 'muted'
}) {
  const valueClass =
    tone === 'danger'
      ? 'text-red-700'
      : tone === 'muted'
        ? 'text-neutral-500'
        : 'text-neutral-900'

  return (
    <div className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {label}
      </p>
      <p className={`mt-1 text-base font-semibold tabular-nums ${valueClass}`}>
        {value}
      </p>
    </div>
  )
}

function formatOptionalAmount(amount: number | null) {
  if (amount === null) {
    return '—'
  }

  return formatVndAmount(amount)
}

export function SpendingSummary({
  spentAmount,
  remainingAmount,
  referenceDailyAmount,
  safeDailyAmount,
}: SpendingSummaryProps) {
  const remainingTone =
    remainingAmount === null
      ? 'muted'
      : remainingAmount < 0
        ? 'danger'
        : 'default'

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Tổng quan chi tiêu</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Bốn chỉ số chính của tháng hiện tại.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <MetricCard label="Đã chi" value={formatVndAmount(spentAmount)} />
        <MetricCard
          label="Còn lại"
          value={formatOptionalAmount(remainingAmount)}
          tone={remainingTone}
        />
        <MetricCard
          label="Ngân sách tham chiếu/ngày"
          value={formatOptionalAmount(referenceDailyAmount)}
          tone={referenceDailyAmount === null ? 'muted' : 'default'}
        />
        <MetricCard
          label="Ngân sách an toàn/ngày"
          value={formatOptionalAmount(safeDailyAmount)}
          tone={safeDailyAmount === null ? 'muted' : 'default'}
        />
      </div>
    </section>
  )
}
