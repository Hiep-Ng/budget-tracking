import type { ComponentType } from 'react'
import Link from 'next/link'
import {
  BusIcon,
  ChevronRightIcon,
  CircleHelpIcon,
  ClapperboardIcon,
  HandCoinsIcon,
  HeartPulseIcon,
  HouseIcon,
  PlusIcon,
  ReceiptIcon,
  ShoppingBagIcon,
  UsersIcon,
  UtensilsIcon,
} from 'lucide-react'
import type { ExpenseTransaction } from '@/app/actions/transactions'
import { AppCard } from '@/app/components/shared'
import { formatVndAmount } from '@/lib/finance'
import {
  formatTransactionCategoryLabel,
  formatTransactionDateTimeLabel,
  TRANSACTION_CATEGORIES,
  type TransactionCategory,
} from '@/lib/transactions'

type RecentTransactionsProps = {
  transactions: ReadonlyArray<ExpenseTransaction>
}

const CATEGORY_ICONS: Record<
  TransactionCategory,
  ComponentType<{ className?: string }>
> = {
  food: UtensilsIcon,
  transport: BusIcon,
  shopping: ShoppingBagIcon,
  housing: HouseIcon,
  bills: ReceiptIcon,
  health: HeartPulseIcon,
  entertainment: ClapperboardIcon,
  family: UsersIcon,
  more: HandCoinsIcon,
  other: CircleHelpIcon,
  more: HandCoinsIcon,
}

function CategoryIcon({ category }: { category: string }) {
  const Icon = (TRANSACTION_CATEGORIES as readonly string[]).includes(category)
    ? CATEGORY_ICONS[category as TransactionCategory]
    : CircleHelpIcon

  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-muted text-foreground">
      <Icon className="size-4" aria-hidden="true" />
    </span>
  )
}

export function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  return (
    <AppCard className="gap-4">
      <div className="flex items-center justify-between gap-inline">
        <h2 className="font-heading text-heading font-semibold text-foreground">
          Chi tiêu gần đây
        </h2>
        {transactions.length > 0 ? (
          <Link
            href="/expenses"
            className="inline-flex min-h-touch items-center gap-1 text-label font-medium text-foreground"
          >
            Xem tất cả
            <ChevronRightIcon className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-control bg-muted px-4 py-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-pill bg-primary/20 text-foreground">
            <ReceiptIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-stack">
            <p className="text-label font-medium text-foreground">
              Chưa có khoản chi nào
            </p>
            <p className="text-caption text-muted-foreground">
              Thêm khoản chi đầu tiên để bắt đầu theo dõi chi tiêu gia đình.
            </p>
          </div>
          <Link
            href="/expenses"
            className="inline-flex min-h-touch items-center justify-center gap-stack rounded-control bg-primary px-5 text-body font-medium text-primary-foreground shadow-card"
          >
            <PlusIcon className="size-4" aria-hidden="true" />
            Thêm khoản chi
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col">
          {transactions.map((transaction) => {
            const note = transaction.note?.trim() ?? ''
            const categoryLabel = formatTransactionCategoryLabel(
              transaction.category
            )
            const title = note || categoryLabel
            const dateTimeLabel = formatTransactionDateTimeLabel(
              transaction.created_at,
              transaction.transaction_date
            )

            return (
              <li
                key={transaction.id}
                className="flex items-start gap-inline border-b border-border py-3 last:border-b-0 last:pb-0 first:pt-0"
              >
                <CategoryIcon category={transaction.category} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-label font-semibold text-foreground">
                    {title}
                  </p>
                  {note ? (
                    <p className="mt-0.5 truncate text-caption text-muted-foreground">
                      {categoryLabel}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <p className="whitespace-nowrap text-caption text-muted-foreground">
                    {dateTimeLabel}
                  </p>
                  <p className="text-label font-semibold tabular-nums text-foreground">
                    {formatVndAmount(transaction.amount)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </AppCard>
  )
}
