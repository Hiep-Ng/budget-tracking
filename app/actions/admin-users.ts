
'use server'

import argon2 from 'argon2'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function createMemberAction(formData: FormData) {
  // Kiểm tra người thực hiện có phải Admin không
  await requireAdmin()

  const userCode = String(formData.get('userCode') || '')
    .trim()
    .toUpperCase()

  const name = String(formData.get('name') || '').trim()
  const password = String(formData.get('password') || '')

  // Kiểm tra dữ liệu đầu vào
  if (!userCode || !name || !password) {
    redirect('/admin/users?error=missing')
  }

  if (!/^[A-Z0-9_-]+$/.test(userCode)) {
    redirect('/admin/users?error=invalid_code')
  }

  if (password.length < 8) {
    redirect('/admin/users?error=weak_password')
  }

  // Mã hóa mật khẩu bằng Argon2id. Không ghi mật khẩu hoặc hash ra log.
  let passwordHash: string

  try {
    passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    })
  } catch (error) {
    console.error(
      'Create member hash failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/admin/users?error=failed')
  }

  // Tạo tài khoản Member
  let insertError: { code?: string; message?: string } | null = null

  try {
    const result = await supabaseAdmin
      .from('app_users')
      .insert({
        user_code: userCode,
        name,
        password_hash: passwordHash,
        role: 'member',
        is_active: true,
      })

    insertError = result.error
  } catch (error) {
    console.error(
      'Create member request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/admin/users?error=failed')
  }

  if (insertError) {
    if (insertError.code === '23505') {
      redirect('/admin/users?error=duplicate')
    }

    console.error(
      'Create member failed:',
      insertError.code ?? 'unknown',
      insertError.message ?? ''
    )
    redirect('/admin/users?error=failed')
  }

  revalidatePath('/admin/users')

  redirect('/admin/users?success=created')
}
