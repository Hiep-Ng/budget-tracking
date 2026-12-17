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
    <header className="flex flex-col gap-stack">
      <p className="inline-flex items-center gap-stack text-label font-medium text-muted-foreground">
        <SparklesIcon className="size-4 text-primary" aria-hidden="true" />
        {greeting}
      </p>
      <h1 className="font-heading text-title font-semibold text-foreground">
        {userName}
      </h1>
      <p className="inline-flex items-center gap-stack text-caption text-muted-foreground">
        <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
        {dateLabel}
      </p>
    </header>
  )
}
