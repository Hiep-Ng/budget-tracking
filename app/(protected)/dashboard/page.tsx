
import { getCurrentUser } from '@/lib/session'
import { logoutAction } from '@/app/actions/auth'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-green-800">
            Family Expense
          </h1>

          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
            >
              Đăng xuất
            </button>
          </form>
        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            Xin chào, {user.name}!
          </h2>

          <p className="mt-2 text-gray-500">
            Bạn đã đăng nhập thành công.
          </p>

          <p className="mt-4 text-sm">
            User ID: {user.userCode}
          </p>

          <p className="text-sm">
            Role: {user.role}
          </p>
        </div>
      </div>
    </main>
  )
}
