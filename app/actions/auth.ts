
'use server'

import { redirect } from 'next/navigation'
import { authenticateUser } from '@/lib/auth'
import {
  isPasswordLengthValid,
  isUserCodeWithinLimit,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USER_CODE_MAX_LENGTH,
} from '@/lib/input-limits'
import { createSession, deleteSession } from '@/lib/session'

export type LoginState = {
  error?: string
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const userCode = String(formData.get('userCode') ?? '')
  const password = String(formData.get('password') ?? '')

  const normalizedUserCode = userCode.trim()

  if (!normalizedUserCode || !password) {
    return { error: 'Vui lòng nhập đầy đủ thông tin.' }
  }

  if (!isUserCodeWithinLimit(normalizedUserCode)) {
    return {
      error: `Mã người dùng không được vượt quá ${USER_CODE_MAX_LENGTH} ký tự.`,
    }
  }

  if (!isPasswordLengthValid(password)) {
    if (password.length < PASSWORD_MIN_LENGTH) {
      return { error: `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự.` }
    }

    return {
      error: `Mật khẩu không được vượt quá ${PASSWORD_MAX_LENGTH} ký tự.`,
    }
  }

  let user

  try {
    user = await authenticateUser(userCode, password)
  } catch (error) {
    console.error('Login error:', error)
    return { error: 'Đã xảy ra lỗi. Vui lòng thử lại sau.' }
  }

  if (!user) {
    return { error: 'User ID hoặc mật khẩu không chính xác.' }
  }

  try {
    await createSession(user)
  } catch (error) {
    console.error('Session error:', error)
    return { error: 'Không thể tạo phiên đăng nhập.' }
  }

  redirect('/dashboard')
}

// Logout current user
export async function logoutAction() {
    await deleteSession()
    redirect('/login')
  }
