
import { Suspense } from 'react'
import { requireAdmin } from '@/lib/session'

async function AdminUsersContent() {
  const admin = await requireAdmin()

  return (
    <main>
      <h1>Quản lý người dùng</h1>

      <p>Xin chào Admin: {admin.name}</p>

      <p>Đây là khu vực quản lý tài khoản.</p>
    </main>
  )
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<p>Đang tải trang quản lý...</p>}>
      <AdminUsersContent />
    </Suspense>
  )
}
