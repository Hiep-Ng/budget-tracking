import { formatVndAmount } from '@/lib/transactions'

type StatementSummaryProps = {
  totalAmount: number
  transactionCount: number
}

export function StatementSummary({
  totalAmount,
  transactionCount,
}: StatementSummaryProps) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white px-4 py-4">
      <p className="text-2xl font-semibold tracking-tight">
        {formatVndAmount(totalAmount)}
      </p>
      <p className="mt-1 text-sm text-neutral-600">
        {transactionCount} giao dịch
      </p>
    </section>
  )
}
