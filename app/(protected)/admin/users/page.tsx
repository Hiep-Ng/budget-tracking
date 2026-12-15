
import { Suspense } from 'react'
import { createMemberAction } from '@/app/actions/admin-users'
import { requireAdmin } from '@/lib/session'

type AdminUsersSearchParams = Promise<{
  success?: string | string[]
  error?: string | string[]
}>

const SUCCESS_MESSAGES: Record<string, string> = {
  created: 'Đã tạo tài khoản thành viên.',
}

const ERROR_MESSAGES: Record<string, string> = {
  missing: 'Vui lòng nhập đầy đủ mã đăng nhập, tên và mật khẩu.',
  invalid_code:
    'Mã đăng nhập chỉ được gồm chữ cái, số, dấu gạch dưới hoặc dấu gạch ngang.',
  weak_password: 'Mật khẩu phải có ít nhất 8 ký tự.',
  duplicate: 'Mã đăng nhập đã tồn tại.',
  failed: 'Không thể tạo tài khoản. Vui lòng thử lại.',
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

async function AdminUsersContent({
  searchParams,
}: {
  searchParams: AdminUsersSearchParams
}) {
  const admin = await requireAdmin()
  const params = await searchParams
  const successMessage = SUCCESS_MESSAGES[readParam(params.success) ?? '']
  const errorMessage = ERROR_MESSAGES[readParam(params.error) ?? '']

  return (
    <main>
      <h1>Quản lý người dùng</h1>

      <p>Xin chào Admin: {admin.name}</p>

      {successMessage ? <p>{successMessage}</p> : null}
      {errorMessage ? <p>{errorMessage}</p> : null}

      <form action={createMemberAction}>
        <p>Tài khoản mới có vai trò thành viên.</p>

        <div>
          <label htmlFor="userCode">Mã đăng nhập</label>
          <input
            id="userCode"
            name="userCode"
            type="text"
            required
            autoComplete="off"
            pattern="[A-Za-z0-9_-]+"
            placeholder="Ví dụ: USR001"
          />
        </div>

        <div>
          <label htmlFor="name">Tên thành viên</label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </div>

        <button type="submit">Tạo tài khoản</button>
      </form>
    </main>
  )
}

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: AdminUsersSearchParams
}) {
  return (
    <Suspense fallback={<p>Đang tải trang quản lý...</p>}>
      <AdminUsersContent searchParams={searchParams} />
    </Suspense>
  )
}
