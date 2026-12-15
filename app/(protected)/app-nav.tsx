import Link from 'next/link'
import { logoutAction } from '@/app/actions/auth'
import type { AuthUser } from '@/lib/auth'

type AppNavProps = {
  user: AuthUser
}

export function AppNav({ user }: AppNavProps) {
  return (
    <nav className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link href="/dashboard" className="font-medium text-neutral-900">
            Dashboard
          </Link>
          <Link href="/expenses" className="text-neutral-700">
            Chi tiêu
          </Link>
          {user.role === 'admin' ? (
            <Link href="/admin/users" className="text-neutral-700">
              Thành viên
            </Link>
          ) : null}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="text-neutral-600">{user.name}</span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-md border border-neutral-300 px-2.5 py-1.5 text-neutral-800"
            >
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </nav>
  )
}
