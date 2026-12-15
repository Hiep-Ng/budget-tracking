import {
  TRANSACTION_CATEGORIES,
  TRANSACTION_CATEGORY_LABELS,
} from '@/lib/transactions'

export function CategoryOptions() {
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
