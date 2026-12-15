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
      <AppNav user={user} />
      {children}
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
