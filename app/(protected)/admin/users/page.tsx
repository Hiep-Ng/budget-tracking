
import { Suspense } from 'react'
import {
  createMemberAction,
  listMembers,
  resetMemberPasswordAction,
  toggleMemberStatusAction,
  updateMemberNameAction,
} from '@/app/actions/admin-users'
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

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function formatCreatedAt(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('vi-VN')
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
  const membersResult = await listMembers()

  return (
    <main>
      <h1>Quản lý người dùng</h1>

      <p>Xin chào Admin: {admin.name}</p>

      {successMessage ? <p>{successMessage}</p> : null}
      {errorMessage ? <p>{errorMessage}</p> : null}

      <section>
        <h2>Danh sách thành viên</h2>

        {!membersResult.ok ? (
          <p>{membersResult.error}</p>
        ) : membersResult.members.length === 0 ? (
          <p>Chưa có thành viên nào</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã đăng nhập</th>
                <th>Tên thành viên</th>
                <th>Đặt lại mật khẩu</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {membersResult.members.map((member, index) => (
                <tr key={member.id}>
                  <td>{index + 1}</td>
                  <td>{member.user_code}</td>
                  <td>
                    <form action={updateMemberNameAction}>
                      <input
                        type="hidden"
                        name="memberId"
                        value={member.id}
                      />
                      <label htmlFor={`newName-${member.id}`}>
                        Tên thành viên
                      </label>
                      <input
                        id={`newName-${member.id}`}
                        name="newName"
                        type="text"
                        required
                        defaultValue={member.name}
                        autoComplete="off"
                      />
                      <button type="submit">Lưu tên</button>
                    </form>
                  </td>
                  <td>
                    <form action={resetMemberPasswordAction}>
                      <input
                        type="hidden"
                        name="memberId"
                        value={member.id}
                      />
                      <label htmlFor={`newPassword-${member.id}`}>
                        Mật khẩu mới
                      </label>
                      <input
                        id={`newPassword-${member.id}`}
                        name="newPassword"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                      />
                      <button type="submit">Đặt lại mật khẩu</button>
                    </form>
                  </td>
                  <td>
                    <p>
                      {member.is_active ? 'Đang hoạt động' : 'Đã khóa'}
                    </p>
                    <form action={toggleMemberStatusAction}>
                      <input
                        type="hidden"
                        name="memberId"
                        value={member.id}
                      />
                      <button type="submit">
                        {member.is_active ? 'Khóa tài khoản' : 'Mở khóa'}
                      </button>
                    </form>
                  </td>
                  <td>{formatCreatedAt(member.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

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
