"use client"

import type { ComponentProps } from "react"
import { Loader2Icon } from "lucide-react"

import { Button } from "@/app/components/ui/button"
import { cn } from "@/lib/utils"

export type AppButtonVariant = "primary" | "secondary" | "destructive" | "ghost"
export type AppButtonSize = "default" | "sm" | "lg" | "icon"

const variantMap = {
  primary: "default",
  secondary: "secondary",
  destructive: "destructive",
  ghost: "ghost",
} as const

const sizeClasses: Record<AppButtonSize, string> = {
  default: "h-touch min-h-touch gap-stack rounded-control px-5 text-body",
  sm: "h-touch min-h-touch gap-1.5 rounded-control px-4 text-label md:h-9 md:min-h-9",
  lg: "h-12 min-h-12 gap-stack rounded-control px-6 text-body",
  icon: "size-touch min-h-touch min-w-touch rounded-control",
}

const variantClasses: Record<AppButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-card hover:bg-primary/90 active:bg-primary/80",
  secondary:
    "bg-secondary text-secondary-foreground shadow-card hover:bg-secondary/90 active:bg-secondary/80",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:border-destructive/40 focus-visible:ring-destructive/30",
  ghost: "text-foreground hover:bg-muted hover:text-foreground",
}

export type AppButtonProps = Omit<
  ComponentProps<typeof Button>,
  "variant" | "size"
> & {
  variant?: AppButtonVariant
  size?: AppButtonSize
  loading?: boolean
}

export function AppButton({
  className,
  variant = "primary",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: AppButtonProps) {
  const isDisabled = Boolean(disabled || loading)

  return (
    <Button
      variant={variantMap[variant]}
      size={size === "icon" ? "icon" : "lg"}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "font-medium transition-colors",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
      ) : null}
      {children}
    </Button>
  )
}
