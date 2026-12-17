'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  CirclePlusIcon,
  HouseIcon,
  LogOutIcon,
  ReceiptIcon,
  UsersIcon,
} from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'
import { cn } from '@/lib/utils'

const NAV_ITEM_CLASS =
  'flex h-touch min-h-touch w-full min-w-touch flex-1 items-center justify-center rounded-control text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 hover:bg-muted hover:text-foreground active:scale-95 active:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50'

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function buildAddExpenseHref(pathname: string, search: string) {
  const params = new URLSearchParams(
    isActivePath(pathname, '/expenses') ? search : ''
  )
  params.set('add', '1')
  return `/expenses?${params.toString()}`
}

function AppNavBar({
  pathname,
  addHref,
  addActive,
  isAdmin,
}: {
  pathname: string
  addHref: string
  addActive: boolean
  isAdmin: boolean
}) {
  const homeActive = isActivePath(pathname, '/dashboard')
  const expensesActive = isActivePath(pathname, '/expenses')
  const membersActive = isActivePath(pathname, '/admin')

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-surface border border-border bg-card shadow-raised"
    >
      <div className="mx-auto flex w-full max-w-lg items-end justify-between gap-1 px-page-x py-2 md:max-w-xl">
        <Link
          href="/dashboard"
          aria-label="Home"
          title="Home"
          aria-current={homeActive ? 'page' : undefined}
          className={cn(NAV_ITEM_CLASS, homeActive && 'bg-primary/25 text-foreground')}
        >
          <HouseIcon className="size-5" aria-hidden="true" />
        </Link>

        {isAdmin ? (
          <Link
            href="/admin/users"
            aria-label="Quản lý thành viên"
            title="Quản lý thành viên"
            aria-current={membersActive ? 'page' : undefined}
            className={cn(
              NAV_ITEM_CLASS,
              membersActive && 'bg-primary/25 text-foreground'
            )}
          >
            <UsersIcon className="size-5" aria-hidden="true" />
          </Link>
        ) : null}

        <div className="flex min-w-touch flex-1 justify-center">
          <Link
            href={addHref}
            aria-label="Thêm khoản chi"
            title="Thêm khoản chi"
            aria-current={addActive ? 'page' : undefined}
            className={cn(
              'relative -mt-4 flex size-12 min-h-12 min-w-12 shrink-0 items-center justify-center rounded-pill bg-primary text-primary-foreground shadow-card outline-none transition-[background-color,transform] duration-150 hover:bg-primary/90 active:scale-95 active:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50',
              addActive && 'ring-3 ring-primary/45'
            )}
          >
            <CirclePlusIcon className="size-6" aria-hidden="true" />
          </Link>
        </div>

        <Link
          href="/expenses"
          aria-label="Chi tiêu"
          title="Chi tiêu"
          aria-current={expensesActive ? 'page' : undefined}
          className={cn(
            NAV_ITEM_CLASS,
            expensesActive && 'bg-primary/25 text-foreground'
          )}
        >
          <ReceiptIcon className="size-5" aria-hidden="true" />
        </Link>

        <form action={logoutAction} className="flex min-w-touch flex-1 justify-center">
          <button
            type="submit"
            aria-label="Đăng xuất"
            title="Đăng xuất"
            className={NAV_ITEM_CLASS}
          >
            <LogOutIcon className="size-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </nav>
  )
}

function AppNavContent({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const addActive =
    isActivePath(pathname, '/expenses') && searchParams.get('add') === '1'

  return (
    <AppNavBar
      pathname={pathname}
      addHref={buildAddExpenseHref(pathname, searchParams.toString())}
      addActive={addActive}
      isAdmin={isAdmin}
    />
  )
}

function AppNavFallback({ isAdmin }: { isAdmin: boolean }) {
  return (
    <AppNavBar
      pathname=""
      addHref="/expenses?add=1"
      addActive={false}
      isAdmin={isAdmin}
    />
  )
}

export function AppNav({ isAdmin = false }: { isAdmin?: boolean }) {
  return (
    <Suspense fallback={<AppNavFallback isAdmin={isAdmin} />}>
      <AppNavContent isAdmin={isAdmin} />
    </Suspense>
  )
}
