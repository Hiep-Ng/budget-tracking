'use client'

import { useActionState } from 'react'
import { HouseIcon } from 'lucide-react'
import { loginAction, type LoginState } from '../actions/auth'
import { AppButton, AppCard, AppInput } from '@/app/components/shared'

const initialState: LoginState = {}

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState
  )

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-page-x py-page-y">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-16 -left-10 size-56 rounded-pill bg-primary/30 blur-3xl" />
        <div className="absolute top-1/3 -right-12 size-64 rounded-pill bg-secondary/40 blur-3xl" />
        <div className="absolute -bottom-20 left-1/4 size-52 rounded-pill bg-butter/50 blur-3xl" />
      </div>

      <AppCard className="relative z-10 w-full max-w-sm gap-6 p-6 shadow-raised md:p-8">
        <div className="flex flex-col items-center gap-stack text-center">
          <span className="flex size-14 items-center justify-center rounded-pill bg-primary/25 text-foreground shadow-card">
            <HouseIcon className="size-7" aria-hidden="true" />
          </span>
          <h1 className="font-heading text-title font-semibold text-foreground">
            Family Expense
          </h1>
          <p className="text-label text-muted-foreground">
            Đăng nhập để quản lý chi tiêu
          </p>
        </div>

        <form action={formAction} className="flex w-full flex-col gap-section">
          <AppInput
            id="userCode"
            name="userCode"
            type="text"
            required
            autoComplete="username"
            label="User ID"
            placeholder="Ví dụ: ADMIN001"
          />

          <AppInput
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            label="Mật khẩu"
            placeholder="Nhập mật khẩu"
          />

          {state?.error ? (
            <p
              className="rounded-control bg-destructive/15 px-4 py-3 text-label text-destructive"
              role="alert"
            >
              {state.error}
            </p>
          ) : null}

          <AppButton type="submit" className="w-full" loading={pending}>
            {pending ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </AppButton>
        </form>
      </AppCard>
    </main>
  )
}
