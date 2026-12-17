'use client'

import { useFormStatus } from 'react-dom'
import { AppButton, type AppButtonProps } from '@/app/components/shared'

type PendingSubmitButtonProps = Omit<AppButtonProps, 'type' | 'loading'> & {
  pendingLabel: string
}

export function PendingSubmitButton({
  pendingLabel,
  children,
  ...props
}: PendingSubmitButtonProps) {
  const { pending } = useFormStatus()

  return (
    <AppButton type="submit" loading={pending} {...props}>
      {pending ? pendingLabel : children}
    </AppButton>
  )
}
