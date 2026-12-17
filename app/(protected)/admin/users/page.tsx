import { Suspense } from 'react'
import { listMembers } from '@/app/actions/admin-users'
import {
  AdminUsersHeader,
  CreateMemberForm,
  MemberList,
} from '@/app/components/admin'
import { requireAdmin } from '@/lib/session'

type AdminUsersSearchParams = Promise<{
  success?: string | string[]
  error?: string | string[]
}>

const SUCCESS_MESSAGES: Record<string, string> = {
  created: 'Đã tạo tài khoản thành viên.',
  renamed: 'Đã cập nhật tên thành viên.',
  password_reset: 'Đã đặt lại mật khẩu thành viên.',
  locked: 'Đã khóa tài khoản thành viên.',
  unlocked: 'Đã mở khóa tài khoản thành viên.',
}

const ERROR_MESSAGES: Record<string, string> = {
  missing: 'Vui lòng nhập đầy đủ mã đăng nhập, tên và mật khẩu.',
  invalid_code:
    'Mã đăng nhập chỉ được gồm chữ cái, số, dấu gạch dưới hoặc dấu gạch ngang.',
  code_too_long: 'Mã đăng nhập không được vượt quá 32 ký tự.',
  name_too_long: 'Tên thành viên không được vượt quá 100 ký tự.',
  weak_password: 'Mật khẩu phải có ít nhất 8 ký tự.',
  password_too_long: 'Mật khẩu không được vượt quá 128 ký tự.',
  duplicate: 'Mã đăng nhập đã tồn tại.',
  failed: 'Không thể tạo tài khoản. Vui lòng thử lại.',
  name_missing: 'Vui lòng nhập tên thành viên.',
  rename_failed: 'Không thể cập nhật tên. Vui lòng thử lại.',
  member_not_found: 'Không tìm thấy thành viên cần cập nhật.',
  reset_missing: 'Vui lòng nhập mật khẩu mới.',
  reset_failed: 'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
  session_revoke_failed:
    'Mật khẩu đã được cập nhật nhưng không thu hồi được phiên đăng nhập cũ. Vui lòng thử đặt lại mật khẩu lần nữa.',
  status_missing: 'Không xác định được thành viên cần thay đổi trạng thái.',
  status_failed: 'Không thể thay đổi trạng thái tài khoản. Vui lòng thử lại.',
  status_session_revoke_failed:
    'Tài khoản đã được khóa nhưng không thu hồi được phiên đăng nhập. Vui lòng thử khóa lại lần nữa.',
}

const CREATE_ERROR_CODES = new Set([
  'missing',
  'invalid_code',
  'code_too_long',
  'duplicate',
  'failed',
])

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

async function AdminUsersContent({
  searchParams,
}: {
  searchParams: AdminUsersSearchParams
}) {
  await requireAdmin()
  const params = await searchParams
  const successCode = readParam(params.success) ?? ''
  const errorCode = readParam(params.error) ?? ''
  const successMessage = SUCCESS_MESSAGES[successCode]
  const errorMessage = ERROR_MESSAGES[errorCode]
  const createErrorMessage =
    errorMessage && CREATE_ERROR_CODES.has(errorCode) ? errorMessage : null
  const pageErrorMessage =
    errorMessage && !CREATE_ERROR_CODES.has(errorCode) ? errorMessage : null
  const membersResult = await listMembers()
  const members = membersResult.ok ? membersResult.members : []
  const activeCount = membersResult.ok
    ? members.filter((member) => member.is_active).length
    : null
  const totalCount = membersResult.ok ? members.length : null

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-section px-page-x py-page-y">
      <AdminUsersHeader activeCount={activeCount} totalCount={totalCount} />

      {successMessage ? (
        <p className="rounded-control bg-secondary/25 px-4 py-3 text-label text-secondary-foreground">
          {successMessage}
        </p>
      ) : null}
      {pageErrorMessage ? (
        <p
          className="rounded-control bg-destructive/15 px-4 py-3 text-label text-destructive"
          role="alert"
        >
          {pageErrorMessage}
        </p>
      ) : null}

      <CreateMemberForm errorMessage={createErrorMessage} />

      <MemberList
        members={members}
        loadError={membersResult.ok ? null : membersResult.error}
      />
    </main>
  )
}

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: AdminUsersSearchParams
}) {
  return (
    <Suspense
      fallback={
        <p className="px-page-x py-page-y text-label text-muted-foreground">
          Đang tải trang quản lý...
        </p>
      }
    >
      <AdminUsersContent searchParams={searchParams} />
    </Suspense>
  )
}
