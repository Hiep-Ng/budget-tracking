type AdminUsersHeaderProps = {
  activeCount: number | null
  totalCount: number | null
}

export function AdminUsersHeader({
  activeCount,
  totalCount,
}: AdminUsersHeaderProps) {
  const hasCounts = activeCount !== null && totalCount !== null

  return (
    <header className="flex flex-col gap-stack">
      <h1 className="font-heading text-title font-semibold text-foreground">
        Quản lý thành viên
      </h1>
      <p className="text-label text-muted-foreground">
        Tạo và quản lý tài khoản cho các thành viên trong gia đình
      </p>
      {hasCounts ? (
        <p className="text-caption text-muted-foreground">
          <span className="font-medium text-foreground">{activeCount}</span>
          {' '}
          đang hoạt động
          <span aria-hidden="true"> · </span>
          <span className="font-medium text-foreground">{totalCount}</span>
          {' '}
          tài khoản
        </p>
      ) : null}
    </header>
  )
}
