
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { logoutAction } from '@/app/actions/auth'

async function DashboardContent() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <main>
      <h1>Dashboard</h1>

      <p>Xin chào: {user.name}</p>
      <p>Mã người dùng: {user.userCode}</p>
      <p>Vai trò: {user.role}</p>

      <form action={logoutAction}>
        <button type="submit">Đăng xuất</button>
      </form>
    </main>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Đang tải Dashboard...</p>}>
      <DashboardContent />
    </Suspense>
  )
}
