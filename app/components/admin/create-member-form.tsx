'use client'

import { useState, type FormEvent } from 'react'
import { createMemberAction } from '@/app/actions/admin-users'
import { AppCard, AppInput } from '@/app/components/shared'
import {
  MEMBER_NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USER_CODE_MAX_LENGTH,
} from '@/lib/input-limits'
import { PendingSubmitButton } from './pending-submit-button'

const USER_CODE_PATTERN = /^[A-Za-z0-9_-]+$/

type CreateMemberFormProps = {
  errorMessage?: string | null
}

type FieldErrors = {
  userCode?: string
  name?: string
  password?: string
}

function readField(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function validateCreateMember(formData: FormData): FieldErrors {
  const userCode = readField(formData, 'userCode')
  const name = readField(formData, 'name')
  const password = String(formData.get('password') ?? '')
  const errors: FieldErrors = {}

  if (!userCode) {
    errors.userCode = 'Vui lòng nhập mã đăng nhập.'
  } else if (userCode.length > USER_CODE_MAX_LENGTH) {
    errors.userCode = 'Mã đăng nhập không được vượt quá 32 ký tự.'
  } else if (!USER_CODE_PATTERN.test(userCode)) {
    errors.userCode =
      'Mã đăng nhập chỉ được gồm chữ cái, số, dấu gạch dưới hoặc dấu gạch ngang.'
  }

  if (!name) {
    errors.name = 'Vui lòng nhập tên thành viên.'
  } else if (name.length > MEMBER_NAME_MAX_LENGTH) {
    errors.name = 'Tên thành viên không được vượt quá 100 ký tự.'
  }

  if (!password) {
    errors.password = 'Vui lòng nhập mật khẩu.'
  } else if (password.length < PASSWORD_MIN_LENGTH) {
    errors.password = 'Mật khẩu phải có ít nhất 8 ký tự.'
  } else if (password.length > PASSWORD_MAX_LENGTH) {
    errors.password = 'Mật khẩu không được vượt quá 128 ký tự.'
  }

  return errors
}

export function CreateMemberForm({ errorMessage = null }: CreateMemberFormProps) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const errors = validateCreateMember(new FormData(event.currentTarget))
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      event.preventDefault()
    }
  }

  return (
    <AppCard className="gap-4">
      <div className="flex flex-col gap-stack">
        <h2 className="font-heading text-heading font-semibold text-foreground">
          Thêm thành viên
        </h2>
        <p className="text-caption text-muted-foreground">
          Tài khoản mới có vai trò thành viên.
        </p>
      </div>

      <form
        action={createMemberAction}
        onSubmit={handleSubmit}
        className="flex flex-col gap-field"
        noValidate
      >
        <div className="grid grid-cols-1 gap-field md:grid-cols-3">
          <AppInput
            id="userCode"
            name="userCode"
            type="text"
            required
            autoComplete="off"
            maxLength={USER_CODE_MAX_LENGTH}
            label="Mã đăng nhập"
            placeholder="Ví dụ: USR001"
            error={fieldErrors.userCode}
          />
          <AppInput
            id="name"
            name="name"
            type="text"
            required
            autoComplete="off"
            maxLength={MEMBER_NAME_MAX_LENGTH}
            label="Tên thành viên"
            placeholder="Ví dụ: Mẹ"
            error={fieldErrors.name}
          />
          <AppInput
            id="password"
            name="password"
            type="password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            autoComplete="new-password"
            label="Mật khẩu"
            placeholder="Ít nhất 8 ký tự"
            error={fieldErrors.password}
          />
        </div>

        {errorMessage ? (
          <p
            className="rounded-control bg-destructive/15 px-4 py-3 text-label text-destructive"
            role="alert"
          >
            {errorMessage}
          </p>
        ) : null}

        <PendingSubmitButton
          pendingLabel="Đang tạo..."
          className="w-full md:w-auto md:self-end"
        >
          Tạo tài khoản
        </PendingSubmitButton>
      </form>
    </AppCard>
  )
}
