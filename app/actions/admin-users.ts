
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

  // Mã hóa mật khẩu bằng Argon2id
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  })

  // Tạo tài khoản Member
  const { error } = await supabaseAdmin
    .from('app_users')
    .insert({
      user_code: userCode,
      name,
      password_hash: passwordHash,
      role: 'member',
      is_active: true,
    })

  if (error) {
    if (error.code === '23505') {
      redirect('/admin/users?error=duplicate')
    }

    console.error('Create member error:', error)
    redirect('/admin/users?error=failed')
  }

  revalidatePath('/admin/users')

  redirect('/admin/users?success=created')
}
