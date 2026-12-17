"use client"

import { useId, type ComponentProps, type ReactNode } from "react"

import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"
import { Textarea } from "@/app/components/ui/textarea"
import { cn } from "@/lib/utils"

const fieldClassName =
  "h-touch min-h-touch w-full rounded-control border-border bg-background px-3.5 text-body text-foreground shadow-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/40 disabled:bg-muted md:text-label"

type AppInputSharedProps = {
  label?: ReactNode
  error?: string
  hint?: string
  className?: string
  inputClassName?: string
}

type AppInputFieldProps = AppInputSharedProps & {
  multiline?: false
} & Omit<ComponentProps<"input">, "className">

type AppTextareaFieldProps = AppInputSharedProps & {
  multiline: true
} & Omit<ComponentProps<"textarea">, "className">

export type AppInputProps = AppInputFieldProps | AppTextareaFieldProps

export function AppInput(props: AppInputProps) {
  const generatedId = useId()
  const {
    label,
    error,
    hint,
    className,
    inputClassName,
    id,
    disabled,
    required,
    multiline,
    ...rest
  } = props
  const inputId = id ?? generatedId
  const describedBy = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined
  const invalid = Boolean(error)
  const isMultiline = multiline === true

  return (
    <div
      className={cn("flex w-full flex-col gap-field", className)}
      data-disabled={disabled || undefined}
    >
      {label ? (
        <Label
          htmlFor={inputId}
          className="text-label font-medium text-foreground"
        >
          {label}
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
      ) : null}

      {isMultiline ? (
        <Textarea
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            fieldClassName,
            "h-auto min-h-24 py-3",
            inputClassName
          )}
          {...(rest as Omit<ComponentProps<"textarea">, "className">)}
        />
      ) : (
        <Input
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(fieldClassName, inputClassName)}
          {...(rest as Omit<ComponentProps<"input">, "className">)}
        />
      )}

      {error ? (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="text-label text-destructive"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-label text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
