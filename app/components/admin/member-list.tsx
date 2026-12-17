import { UsersIcon } from 'lucide-react'
import type { MemberListItem } from '@/app/actions/admin-users'
import { AppBadge, AppCard } from '@/app/components/shared'
import { MemberActions } from './member-actions'

type MemberListProps = {
  members: MemberListItem[]
  loadError?: string | null
}

function formatCreatedAt(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('vi-VN')
}

function MemberStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <AppBadge variant={isActive ? 'success' : 'danger'}>
      {isActive ? 'Đang hoạt động' : 'Đã khóa'}
    </AppBadge>
  )
}

export function MemberList({ members, loadError = null }: MemberListProps) {
  return (
    <AppCard className="gap-4">
      <div className="flex min-w-0 flex-col gap-stack">
        <h2 className="font-heading text-heading font-semibold text-foreground">
          Danh sách thành viên
        </h2>
        {loadError ? null : (
          <p className="text-caption text-muted-foreground">
            {members.length === 0
              ? 'Chưa có thành viên nào'
              : `${members.length} thành viên`}
          </p>
        )}
      </div>

      {loadError ? (
        <p
          className="rounded-control bg-destructive/15 px-4 py-3 text-label text-destructive"
          role="alert"
        >
          {loadError}
        </p>
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-control bg-muted px-4 py-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-pill bg-primary/20 text-foreground">
            <UsersIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-stack">
            <p className="text-label font-medium text-foreground">
              Chưa có thành viên nào
            </p>
            <p className="text-caption text-muted-foreground">
              Thêm thành viên đầu tiên bằng form phía trên để bắt đầu quản lý
              tài khoản gia đình.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col">
          <div className="hidden border-b border-border pb-3 text-caption font-medium text-muted-foreground md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_7.5rem_5.5rem] md:items-center md:gap-inline">
            <span>Tên thành viên</span>
            <span>Mã đăng nhập</span>
            <span>Trạng thái</span>
            <span>Ngày tạo</span>
            <span className="whitespace-nowrap text-right">Thao tác</span>
          </div>

          <ul>
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-start gap-inline border-b border-border py-3 last:border-b-0 last:pb-0 md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_7.5rem_5.5rem] md:items-center md:py-3"
              >
                <div className="min-w-0 flex-1 md:contents">
                  <div className="flex flex-wrap items-center gap-stack md:min-w-0">
                    <p className="truncate text-label font-semibold text-foreground">
                      {member.name}
                    </p>
                    <span className="md:hidden">
                      <MemberStatusBadge isActive={member.is_active} />
                    </span>
                  </div>
                  <p className="mt-1 text-caption text-muted-foreground md:mt-0 md:text-label">
                    <span className="md:hidden">Mã đăng nhập: </span>
                    {member.user_code}
                  </p>
                  <div className="hidden md:block">
                    <MemberStatusBadge isActive={member.is_active} />
                  </div>
                  <p className="text-caption text-muted-foreground">
                    <span className="md:hidden">Ngày tạo: </span>
                    {formatCreatedAt(member.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 justify-end">
                  <MemberActions member={member} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AppCard>
  )
}
