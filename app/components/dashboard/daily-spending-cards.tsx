import { CalendarHeartIcon, SunriseIcon } from 'lucide-react'
import { AppCard } from '@/app/components/shared'
import { formatVndAmount } from '@/lib/finance'

type DailySpendingCardsProps = {
  todayRemainingAmount: number | null
  safeDailyAmount: number | null
}

function formatDailyAmount(amount: number | null) {
  if (amount === null) {
    return 'Chưa có ngân sách'
  }

  return formatVndAmount(amount)
}

export function DailySpendingCards({
  todayRemainingAmount,
  safeDailyAmount,
}: DailySpendingCardsProps) {
  const hasBudget =
    todayRemainingAmount !== null && safeDailyAmount !== null

  return (
    <section className="grid grid-cols-2 gap-inline">
      <AppCard className="gap-1.5 bg-primary/15 p-3 shadow-card">
        <p className="inline-flex items-center gap-1.5 text-caption font-medium text-muted-foreground">
          <SunriseIcon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          Hôm nay còn có thể tiêu
        </p>
        <p
          className={`font-heading text-heading font-semibold tabular-nums ${
            hasBudget ? 'text-foreground' : 'text-muted-foreground'
          }`}
        >
          {formatDailyAmount(todayRemainingAmount)}
        </p>
        <p className="text-caption text-muted-foreground">
          {hasBudget
            ? todayRemainingAmount === 0
              ? 'Hôm nay đã dùng hết mức tiêu mỗi ngày.'
              : 'Mức tiêu mỗi ngày trừ chi tiêu hôm nay.'
            : 'Thiết lập ngân sách để xem mức tiêu hôm nay.'}
        </p>
      </AppCard>

      <AppCard className="gap-1.5 bg-secondary/25 p-3 shadow-card">
        <p className="inline-flex items-center gap-1.5 text-caption font-medium text-muted-foreground">
          <CalendarHeartIcon
            className="size-3.5 shrink-0 text-secondary-foreground"
            aria-hidden="true"
          />
          Mỗi ngày có thể tiêu
        </p>
        <p
          className={`font-heading text-heading font-semibold tabular-nums ${
            hasBudget ? 'text-foreground' : 'text-muted-foreground'
          }`}
        >
          {formatDailyAmount(safeDailyAmount)}
        </p>
        <p className="text-caption text-muted-foreground">
          {hasBudget
            ? safeDailyAmount === 0
              ? 'Ngân sách còn lại không còn đủ cho các ngày tới.'
              : 'Chia đều ngân sách còn lại cho số ngày còn lại.'
            : 'Thiết lập ngân sách để xem mức tiêu an toàn.'}
        </p>
      </AppCard>
    </section>
  )
}
