import type { ComponentProps } from "react"

import { Card } from "@/app/components/ui/card"
import { cn } from "@/lib/utils"

export type AppCardProps = ComponentProps<typeof Card>

export function AppCard({ className, children, ...props }: AppCardProps) {
  return (
    <Card
      className={cn(
        "gap-section rounded-surface border border-border bg-card p-card py-card text-card-foreground shadow-card ring-0 [--card-spacing:var(--card-padding)]",
        className
      )}
      {...props}
    >
      {children}
    </Card>
  )
}
