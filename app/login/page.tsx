
'use client'

import { useActionState } from 'react'
import { loginAction, type LoginState } from '../actions/auth'

const initialState: LoginState = {}

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState
  )

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <form
        action={formAction}
        className="w-full max-w-sm space-y-5 rounded-xl bg-white p-8 shadow"
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold text-green-800">
            Family Expense
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Đăng nhập để quản lý chi tiêu
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            User ID
          </label>
          <input
            name="userCode"
            type="text"
            required
            autoComplete="username"
            placeholder="Ví dụ: ADMIN001"
            className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-700"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Mật khẩu
          </label>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-700"
          />
        </div>

        {state?.error && (
          <p className="text-sm text-red-600">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-green-800 py-2.5 font-medium text-white hover:bg-green-900 disabled:opacity-60"
        >
          {pending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </main>
  )
}
