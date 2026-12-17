import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { UsersIcon } from 'lucide-react'
import { getCurrentUser } from '@/lib/session'
import { AppNav } from './app-nav'

async function ProtectedContent({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()

  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <>
      {user.role === 'admin' ? (
        <div className="mx-auto flex w-full max-w-3xl justify-end px-page-x pt-3">
          <Link
            href="/admin/users"
            className="inline-flex min-h-touch items-center gap-stack rounded-control px-3 text-label font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <UsersIcon className="size-4" aria-hidden="true" />
            Quản lý thành viên
          </Link>
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
      <AppNav />
    </>
  )
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<div>Đang kiểm tra đăng nhập...</div>}>
      <ProtectedContent>{children}</ProtectedContent>
    </Suspense>
  )
}
