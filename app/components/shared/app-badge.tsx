"use client"

import type { ComponentProps } from "react"

import { Badge } from "@/app/components/ui/badge"
import { cn } from "@/lib/utils"

export type AppBadgeVariant = "neutral" | "success" | "warning" | "danger"

const variantClasses: Record<AppBadgeVariant, string> = {
  neutral: "border-transparent bg-muted text-foreground",
  success: "border-transparent bg-sage/35 text-secondary-foreground",
  warning: "border-transparent bg-butter/70 text-foreground",
  danger: "border-transparent bg-destructive/15 text-destructive",
}

export type AppBadgeProps = Omit<ComponentProps<typeof Badge>, "variant"> & {
  variant?: AppBadgeVariant
}

export function AppBadge({
  className,
  variant = "neutral",
  ...props
}: AppBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-7 rounded-pill px-2.5 text-caption font-medium",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}
