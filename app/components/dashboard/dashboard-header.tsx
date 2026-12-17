import { CalendarDaysIcon, SparklesIcon } from 'lucide-react'

type DashboardHeaderProps = {
  greeting: string
  userName: string
  dateLabel: string
}

export function DashboardHeader({
  greeting,
  userName,
  dateLabel,
}: DashboardHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-inline">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-inline gap-y-0.5">
        <p className="inline-flex shrink-0 items-center gap-1.5 text-label font-medium text-muted-foreground">
          <SparklesIcon className="size-4 text-primary" aria-hidden="true" />
          {greeting}
        </p>
        <h1 className="min-w-0 truncate font-heading text-heading font-semibold text-foreground md:text-title">
          {userName}
        </h1>
      </div>
      <p className="inline-flex max-w-[11.5rem] shrink-0 items-start gap-1.5 text-right text-caption text-muted-foreground sm:max-w-none">
        <CalendarDaysIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <span>{dateLabel}</span>
      </p>
    </header>
  )
}
