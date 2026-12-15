import type { ExpenseTransaction } from '@/app/actions/transactions'
import type { TransactionCategory } from '@/lib/transactions'

export type CategoryFilter = TransactionCategory | 'all'

export type DayGroup = {
  date: string
  items: ExpenseTransaction[]
}
