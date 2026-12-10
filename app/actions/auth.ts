
'use server'

import { redirect } from 'next/navigation'
import { authenticateUser } from '@/lib/auth'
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

  if (!userCode.trim() || !password) {
    return { error: 'Vui lòng nhập đầy đủ thông tin.' }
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
