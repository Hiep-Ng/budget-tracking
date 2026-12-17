import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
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
      <div className="flex min-h-0 flex-1 flex-col pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
      <AppNav isAdmin={user.role === 'admin'} />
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
