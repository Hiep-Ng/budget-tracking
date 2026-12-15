import type { ExpenseTransaction } from '@/app/actions/transactions'
import type { DayGroup } from './types'

export function groupTransactionsByDate(
  transactions: ExpenseTransaction[]
): DayGroup[] {
  const groups: DayGroup[] = []
  const indexByDate = new Map<string, number>()

  for (const transaction of transactions) {
    const existingIndex = indexByDate.get(transaction.transaction_date)

    if (existingIndex === undefined) {
      indexByDate.set(transaction.transaction_date, groups.length)
      groups.push({
        date: transaction.transaction_date,
        items: [transaction],
      })
      continue
    }

    groups[existingIndex].items.push(transaction)
  }

  return groups
}

export function formatCreatedAtLabel(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}
