'use client'

import {
  TRANSACTION_CATEGORIES,
  TRANSACTION_CATEGORY_LABELS,
} from '@/lib/transactions'
import type { CategoryFilter } from './types'

const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  ...TRANSACTION_CATEGORIES.map((category) => ({
    value: category as CategoryFilter,
    label: TRANSACTION_CATEGORY_LABELS[category],
  })),
]

type CategoryFilterTabsProps = {
  selectedCategory: CategoryFilter
  onSelectCategory: (category: CategoryFilter) => void
}

export function CategoryFilterTabs({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Lọc danh mục"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      {CATEGORY_TABS.map((tab) => {
        const active = tab.value === selectedCategory

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelectCategory(tab.value)}
            className={
              active
                ? 'shrink-0 rounded-md border border-neutral-900 bg-neutral-900 px-3 py-1.5 text-sm text-white'
                : 'shrink-0 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-sm text-neutral-700'
            }
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
