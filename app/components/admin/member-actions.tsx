'use client'

import { useState, type FormEvent } from 'react'
import { EllipsisIcon } from 'lucide-react'
import {
  resetMemberPasswordAction,
  toggleMemberStatusAction,
  updateMemberNameAction,
  type MemberListItem,
} from '@/app/actions/admin-users'
import {
  AppButton,
  AppDialog,
  AppInput,
} from '@/app/components/shared'
import {
  MEMBER_NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@/lib/input-limits'
import { PendingSubmitButton } from './pending-submit-button'

type MemberActionsProps = {
  member: MemberListItem
}

type DialogKind = 'menu' | 'rename' | 'reset' | 'lock' | null

export function MemberActions({ member }: MemberActionsProps) {
  const [dialog, setDialog] = useState<DialogKind>(null)
  const [nameError, setNameError] = useState<string>()
  const [passwordError, setPasswordError] = useState<string>()

  function closeDialog() {
    setDialog(null)
    setNameError(undefined)
    setPasswordError(undefined)
  }

  function openDialog(next: DialogKind) {
    setNameError(undefined)
    setPasswordError(undefined)
    setDialog(next)
  }

  function handleRenameSubmit(event: FormEvent<HTMLFormElement>) {
    const newName = String(
      new FormData(event.currentTarget).get('newName') ?? ''
    ).trim()

    if (!newName) {
      event.preventDefault()
      setNameError('Vui lòng nhập tên thành viên.')
      return
    }

    if (newName.length > MEMBER_NAME_MAX_LENGTH) {
      event.preventDefault()
      setNameError('Tên thành viên không được vượt quá 100 ký tự.')
      return
    }

    setNameError(undefined)
  }

  function handleResetSubmit(event: FormEvent<HTMLFormElement>) {
    const newPassword = String(
      new FormData(event.currentTarget).get('newPassword') ?? ''
    )

    if (!newPassword) {
      event.preventDefault()
      setPasswordError('Vui lòng nhập mật khẩu mới.')
      return
    }

    if (newPassword.length < PASSWORD_MIN_LENGTH) {
      event.preventDefault()
      setPasswordError('Mật khẩu phải có ít nhất 8 ký tự.')
      return
    }

    if (newPassword.length > PASSWORD_MAX_LENGTH) {
      event.preventDefault()
      setPasswordError('Mật khẩu không được vượt quá 128 ký tự.')
      return
    }

    setPasswordError(undefined)
  }

  return (
    <>
      <AppButton
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Thao tác với ${member.name}`}
        aria-haspopup="dialog"
        onClick={() => openDialog('menu')}
      >
        <EllipsisIcon className="size-5" />
      </AppButton>

      <AppDialog
        open={dialog === 'menu'}
        onOpenChange={(open) => {
          if (!open) {
            setDialog((current) => (current === 'menu' ? null : current))
            setNameError(undefined)
            setPasswordError(undefined)
          }
        }}
        title={member.name}
        description={`Mã đăng nhập: ${member.user_code}`}
      >
        <div className="flex flex-col gap-stack">
          <AppButton
            type="button"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => openDialog('rename')}
          >
            Đổi tên
          </AppButton>
          <AppButton
            type="button"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => openDialog('reset')}
          >
            Đặt lại mật khẩu
          </AppButton>
          {member.is_active ? (
            <AppButton
              type="button"
              variant="ghost"
              className="w-full justify-start text-destructive hover:text-destructive"
              onClick={() => openDialog('lock')}
            >
              Khóa tài khoản
            </AppButton>
          ) : (
            <form action={toggleMemberStatusAction} className="w-full">
              <input type="hidden" name="memberId" value={member.id} />
              <PendingSubmitButton
                variant="secondary"
                pendingLabel="Đang mở khóa..."
                className="w-full"
              >
                Mở khóa tài khoản
              </PendingSubmitButton>
            </form>
          )}
        </div>
      </AppDialog>

      <AppDialog
        open={dialog === 'rename'}
        onOpenChange={(open) => {
          if (!open) {
            setDialog((current) => (current === 'rename' ? null : current))
            setNameError(undefined)
          }
        }}
        title="Đổi tên thành viên"
        description={`Tên hiện tại: ${member.name}`}
      >
        <form
          action={updateMemberNameAction}
          onSubmit={handleRenameSubmit}
          className="flex flex-col gap-field"
          noValidate
        >
          <input type="hidden" name="memberId" value={member.id} />
          <AppInput
            id={`newName-${member.id}`}
            name="newName"
            type="text"
            required
            autoComplete="off"
            maxLength={MEMBER_NAME_MAX_LENGTH}
            label="Tên mới"
            defaultValue={member.name}
            error={nameError}
          />
          <div className="flex flex-col-reverse gap-stack md:flex-row md:justify-end">
            <AppButton
              type="button"
              variant="ghost"
              className="w-full md:w-auto"
              onClick={closeDialog}
            >
              Hủy
            </AppButton>
            <PendingSubmitButton
              pendingLabel="Đang lưu..."
              className="w-full md:w-auto"
            >
              Lưu
            </PendingSubmitButton>
          </div>
        </form>
      </AppDialog>

      <AppDialog
        open={dialog === 'reset'}
        onOpenChange={(open) => {
          if (!open) {
            setDialog((current) => (current === 'reset' ? null : current))
            setPasswordError(undefined)
          }
        }}
        title="Đặt lại mật khẩu"
        description={`Đặt mật khẩu mới cho ${member.name}. Thành viên sẽ cần đăng nhập lại.`}
      >
        <form
          action={resetMemberPasswordAction}
          onSubmit={handleResetSubmit}
          className="flex flex-col gap-field"
          noValidate
        >
          <input type="hidden" name="memberId" value={member.id} />
          <AppInput
            id={`newPassword-${member.id}`}
            name="newPassword"
            type="password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            autoComplete="new-password"
            label="Mật khẩu mới"
            placeholder="Ít nhất 8 ký tự"
            error={passwordError}
          />
          <div className="flex flex-col-reverse gap-stack md:flex-row md:justify-end">
            <AppButton
              type="button"
              variant="ghost"
              className="w-full md:w-auto"
              onClick={closeDialog}
            >
              Hủy
            </AppButton>
            <PendingSubmitButton
              pendingLabel="Đang đặt lại..."
              className="w-full md:w-auto"
            >
              Đặt lại mật khẩu
            </PendingSubmitButton>
          </div>
        </form>
      </AppDialog>

      <AppDialog
        open={dialog === 'lock'}
        onOpenChange={(open) => {
          if (!open) {
            setDialog((current) => (current === 'lock' ? null : current))
          }
        }}
        title="Khóa tài khoản?"
        description={`${member.name} sẽ không đăng nhập được cho đến khi được mở khóa.`}
      >
        <form action={toggleMemberStatusAction} className="flex flex-col gap-field">
          <input type="hidden" name="memberId" value={member.id} />
          <p className="text-label text-muted-foreground">
            Phiên đăng nhập hiện tại của thành viên này sẽ bị thu hồi.
          </p>
          <div className="flex flex-col-reverse gap-stack md:flex-row md:justify-end">
            <AppButton
              type="button"
              variant="ghost"
              className="w-full md:w-auto"
              onClick={closeDialog}
            >
              Hủy
            </AppButton>
            <PendingSubmitButton
              variant="destructive"
              pendingLabel="Đang khóa..."
              className="w-full md:w-auto"
            >
              Khóa tài khoản
            </PendingSubmitButton>
          </div>
        </form>
      </AppDialog>
    </>
  )
}
