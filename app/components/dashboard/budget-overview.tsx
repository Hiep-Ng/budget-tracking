import { PiggyBankIcon, WalletIcon } from 'lucide-react'
import { saveBudgetAction } from '@/app/actions/budget'
import {
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
} from '@/app/components/shared'
import { formatVndAmount } from '@/lib/finance'
import { AccountantSceneSlot } from './accountant-scene-slot'

type BudgetOverviewProps = {
  monthLabel: string
  budgetAmount: number | null
  spentAmount: number
  remainingAmount: number | null
  progressPercent: number
  isOverBudget: boolean
  loadError?: string | null
}

export function BudgetOverview({
  monthLabel,
  budgetAmount,
  spentAmount,
  remainingAmount,
  progressPercent,
  isOverBudget,
  loadError = null,
}: BudgetOverviewProps) {
  const hasBudget = budgetAmount !== null
  // Cap bar width only; progressPercent itself may exceed 100 when overspent.
  const barPercent = hasBudget ? Math.min(100, progressPercent) : 0
  const displayPercent = hasBudget ? progressPercent : 0
  const remainingIsNegative =
    remainingAmount !== null && remainingAmount < 0

  const progressTone = isOverBudget
    ? 'bg-destructive'
    : barPercent >= 80
      ? 'bg-butter'
      : 'bg-secondary'

  return (
    <AppCard className="gap-4 bg-card">
      <div className="grid grid-cols-[minmax(0,1fr)_7.25rem] items-start gap-inline md:grid-cols-[minmax(0,1fr)_38%] md:items-stretch md:gap-4">
        <div className="flex min-w-0 flex-col gap-4 md:col-start-1">
          <div className="flex items-start justify-between gap-inline">
            <div className="flex min-w-0 flex-col gap-stack">
              <p className="inline-flex items-center gap-stack text-caption font-medium text-muted-foreground">
                <WalletIcon className="size-3.5" aria-hidden="true" />
                Ngân sách tháng này
              </p>
              <h2 className="font-heading text-heading font-semibold text-foreground">
                {monthLabel}
              </h2>
            </div>
            <AppBadge
              variant={
                !hasBudget
                  ? 'neutral'
                  : isOverBudget
                    ? 'danger'
                    : barPercent >= 80
                      ? 'warning'
                      : 'success'
              }
            >
              {!hasBudget
                ? 'Chưa thiết lập'
                : isOverBudget
                  ? 'Vượt ngân sách'
                  : `Đã dùng ${displayPercent}%`}
            </AppBadge>
          </div>
        </div>

        <div className="col-start-2 row-start-1 self-stretch md:row-span-2">
          <AccountantSceneSlot />
        </div>

        <div className="col-span-2 col-start-1 row-start-2 flex min-w-0 flex-col gap-4 md:col-span-1">
          {loadError ? (
            <p className="text-label text-destructive" role="alert">
              {loadError}
            </p>
          ) : hasBudget ? (
            <div className="flex flex-col gap-4">
              <div className="rounded-control bg-primary/15 py-4 pr-4 pl-7">
                <p className="text-caption text-muted-foreground">Còn lại</p>
                <p
                  className={`mt-1 font-heading text-display font-semibold tabular-nums ${
                    remainingIsNegative ? 'text-destructive' : 'text-foreground'
                  }`}
                >
                  {formatVndAmount(remainingAmount ?? 0)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-inline">
                <div className="rounded-control bg-muted py-3 pr-3 pl-6">
                  <p className="text-caption text-muted-foreground">Ngân sách</p>
                  <p className="mt-1 text-label font-semibold tabular-nums text-foreground">
                    {formatVndAmount(budgetAmount)}
                  </p>
                </div>
                <div className="rounded-control bg-muted py-3 pr-3 pl-6">
                  <p className="text-caption text-muted-foreground">Đã chi</p>
                  <p className="mt-1 text-label font-semibold tabular-nums text-foreground">
                    {formatVndAmount(spentAmount)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-stack">
                <div className="flex items-center justify-between gap-inline text-caption">
                  <span className="font-medium text-foreground">
                    Tiến độ chi tiêu
                  </span>
                  <span className="text-muted-foreground">
                    {formatVndAmount(spentAmount)} / {formatVndAmount(budgetAmount)}
                  </span>
                </div>
                <div
                  className="h-3 overflow-hidden rounded-pill bg-muted"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={barPercent}
                  aria-label="Tiến độ chi tiêu tháng"
                >
                  <div
                    className={`h-full rounded-pill transition-[width] ${progressTone}`}
                    style={{ width: `${barPercent}%` }}
                  />
                </div>
                <p
                  className={`text-caption ${
                    isOverBudget ? 'text-destructive' : 'text-muted-foreground'
                  }`}
                >
                  {isOverBudget
                    ? `Đã vượt ngân sách (${displayPercent}%).`
                    : `Đã dùng ${displayPercent}% ngân sách tháng.`}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-control bg-muted px-4 py-4">
              <p className="inline-flex items-center gap-stack text-label font-medium text-foreground">
                <PiggyBankIcon className="size-4 text-primary" aria-hidden="true" />
                Chưa thiết lập ngân sách
              </p>
              <p className="text-label text-muted-foreground">
                Nhập số tiền ngân sách tháng này để theo dõi còn lại, tiến độ chi
                tiêu và mức tiêu mỗi ngày.
              </p>
              <p className="text-label tabular-nums text-foreground">
                Đã chi tháng này: {formatVndAmount(spentAmount)}
              </p>
            </div>
          )}

          {hasBudget ? null : (
            <form action={saveBudgetAction} className="flex flex-col gap-field">
              <AppInput
                id="amount"
                name="amount"
                type="text"
                inputMode="numeric"
                required
                autoComplete="off"
                label="Số tiền ngân sách (VND)"
                defaultValue=""
                placeholder="Ví dụ: 10000000"
              />
              <AppButton type="submit" className="w-full">
                Lưu ngân sách
              </AppButton>
            </form>
          )}
        </div>
      </div>
    </AppCard>
  )
}
