'use client'

import { formatBudgetMonthLabel } from '@/lib/budget'

type MonthTabsProps = {
  monthStarts: [string, string, string]
  selectedMonth: string
  onSelectMonth: (monthStart: string) => void
}

export function MonthTabs({
  monthStarts,
  selectedMonth,
  onSelectMonth,
}: MonthTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Chọn tháng"
      className="grid grid-cols-3 gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1"
    >
      {monthStarts.map((monthStart) => {
        const active = monthStart === selectedMonth

        return (
          <button
            key={monthStart}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelectMonth(monthStart)}
            className={
              active
                ? 'rounded-md bg-white px-2 py-2 text-sm font-medium text-neutral-900 shadow-sm'
                : 'rounded-md px-2 py-2 text-sm text-neutral-600'
            }
          >
            {formatBudgetMonthLabel(monthStart)}
          </button>
        )
      })}
    </div>
  )
}
