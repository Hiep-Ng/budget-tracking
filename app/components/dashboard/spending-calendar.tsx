import { CalendarDaysIcon } from 'lucide-react'
import { AppBadge, AppCard } from '@/app/components/shared'
import { getMonthCalendarOffset } from '@/lib/budget'
import {
  formatVndAmount,
  type DailyBudgetCalendarDay,
} from '@/lib/finance'

type SpendingCalendarProps = {
  monthStart: string
  monthLabel: string
  dailyBudget: number | null
  days: ReadonlyArray<DailyBudgetCalendarDay>
}

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const

const STATUS_LABELS: Record<DailyBudgetCalendarDay['status'], string> = {
  within: 'không vượt ngân sách ngày',
  over: 'vượt ngân sách ngày',
  future: 'chưa tới',
  untracked: 'chưa so sánh được với ngân sách',
}

const STATUS_CELL_CLASS: Record<DailyBudgetCalendarDay['status'], string> = {
  within: 'bg-sage/35 text-secondary-foreground',
  over: 'bg-destructive/15 text-destructive',
  future: 'bg-muted/70 text-muted-foreground',
  untracked: 'bg-muted text-foreground',
}

function countDays(
  days: ReadonlyArray<DailyBudgetCalendarDay>,
  status: DailyBudgetCalendarDay['status']
) {
  let count = 0

  for (const day of days) {
    if (day.status === status) {
      count += 1
    }
  }

  return count
}

function dayAriaLabel(
  day: DailyBudgetCalendarDay,
  dailyBudget: number | null
) {
  const spentLabel =
    day.spent > 0 ? `đã chi ${formatVndAmount(day.spent)}` : 'chưa có khoản chi'
  const budgetLabel =
    dailyBudget === null
      ? ''
      : `, mức tham chiếu ${formatVndAmount(dailyBudget)}`

  return `Ngày ${day.day}: ${STATUS_LABELS[day.status]}, ${spentLabel}${budgetLabel}${
    day.isToday ? ', hôm nay' : ''
  }`
}

export function SpendingCalendar({
  monthStart,
  monthLabel,
  dailyBudget,
  days,
}: SpendingCalendarProps) {
  const offset = getMonthCalendarOffset(monthStart)
  const withinCount = countDays(days, 'within')
  const overCount = countDays(days, 'over')
  const hasBudget = dailyBudget !== null

  return (
    <AppCard className="gap-4">
      <div className="flex items-start justify-between gap-inline">
        <div className="flex min-w-0 flex-col gap-stack">
          <p className="inline-flex items-center gap-stack text-caption font-medium text-muted-foreground">
            <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
            Lịch chi tiêu
          </p>
          <h2 className="font-heading text-heading font-semibold text-foreground">
            {monthLabel}
          </h2>
        </div>
        {hasBudget ? (
          <AppBadge variant={overCount > 0 ? 'danger' : 'success'}>
            {overCount > 0 ? `${overCount} ngày vượt` : 'Trong hạn'}
          </AppBadge>
        ) : (
          <AppBadge variant="neutral">Chưa có ngân sách</AppBadge>
        )}
      </div>

      <p className="text-caption text-muted-foreground">
        {hasBudget
          ? `Mỗi ngày so với mức tham chiếu ${formatVndAmount(dailyBudget)}.`
          : 'Thiết lập ngân sách để xem ngày nào vượt hoặc không vượt mức chi tiêu/ngày.'}
      </p>

      {hasBudget ? (
        <p className="text-caption text-muted-foreground">
          {withinCount} ngày không vượt · {overCount} ngày vượt
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAY_LABELS.map((label) => (
            <p
              key={label}
              className="py-1 text-center text-caption font-medium text-muted-foreground"
            >
              {label}
            </p>
          ))}
        </div>

        <div
          className="grid grid-cols-7 gap-1"
          role="list"
          aria-label={`Lịch chi tiêu ${monthLabel}`}
        >
          {Array.from({ length: offset }, (_, index) => (
            <div key={`empty-${index}`} aria-hidden="true" />
          ))}
          {days.map((day) => (
            <div
              key={day.date}
              role="listitem"
              aria-label={dayAriaLabel(day, dailyBudget)}
              title={dayAriaLabel(day, dailyBudget)}
              className={`flex min-h-10 flex-col items-center justify-center rounded-control px-0.5 py-1 text-caption font-medium tabular-nums ${
                STATUS_CELL_CLASS[day.status]
              } ${day.isToday ? 'ring-2 ring-primary' : ''}`}
            >
              <span>{day.day}</span>
            </div>
          ))}
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-caption text-muted-foreground">
        <li className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-pill bg-sage/70"
            aria-hidden="true"
          />
          Không vượt
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-pill bg-destructive/50"
            aria-hidden="true"
          />
          Vượt ngân sách
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-pill bg-muted" aria-hidden="true" />
          Chưa tới
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-pill ring-2 ring-primary"
            aria-hidden="true"
          />
          Hôm nay
        </li>
      </ul>
    </AppCard>
  )
}
