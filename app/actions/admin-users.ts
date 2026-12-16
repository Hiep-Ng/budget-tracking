
'use server'

import argon2 from 'argon2'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import {
  isMemberNameWithinLimit,
  isPasswordLengthValid,
  isUserCodeWithinLimit,
  PASSWORD_MIN_LENGTH,
} from '@/lib/input-limits'
import { deleteAllSessionsForUser, requireAdmin } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase-admin'

export type MemberListItem = {
  id: string
  user_code: string
  name: string
  is_active: boolean
  created_at: string
}

export type ListMembersResult =
  | { ok: true; members: MemberListItem[] }
  | { ok: false; error: string }

export async function listMembers(): Promise<ListMembersResult> {
  await requireAdmin()

  try {
    const { data, error } = await supabaseAdmin
      .from('app_users')
      .select('id, user_code, name, is_active, created_at')
      .eq('role', 'member')
      .order('created_at', { ascending: false })

    if (error) {
      console.error(
        'List members failed:',
        error.code ?? 'unknown',
        error.message ?? ''
      )
      return {
        ok: false,
        error: 'Không thể tải danh sách thành viên. Vui lòng thử lại.',
      }
    }

    return {
      ok: true,
      members: (data ?? []) as MemberListItem[],
    }
  } catch (error) {
    console.error(
      'List members request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    return {
      ok: false,
      error: 'Không thể tải danh sách thành viên. Vui lòng thử lại.',
    }
  }
}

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

  if (!isUserCodeWithinLimit(userCode)) {
    redirect('/admin/users?error=code_too_long')
  }

  if (!/^[A-Z0-9_-]+$/.test(userCode)) {
    redirect('/admin/users?error=invalid_code')
  }

  if (!isMemberNameWithinLimit(name)) {
    redirect('/admin/users?error=name_too_long')
  }

  if (!isPasswordLengthValid(password)) {
    if (password.length < PASSWORD_MIN_LENGTH) {
      redirect('/admin/users?error=weak_password')
    }

    redirect('/admin/users?error=password_too_long')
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

export async function updateMemberNameAction(formData: FormData) {
  await requireAdmin()

  const memberId = String(formData.get('memberId') || '').trim()
  const newName = String(formData.get('newName') || '').trim()

  if (!memberId || !newName) {
    redirect('/admin/users?error=name_missing')
  }

  if (!isMemberNameWithinLimit(newName)) {
    redirect('/admin/users?error=name_too_long')
  }

  let updateError: { code?: string; message?: string } | null = null
  let updatedRows: { id: string }[] | null = null

  try {
    const result = await supabaseAdmin
      .from('app_users')
      .update({
        name: newName,
        updated_at: new Date().toISOString(),
      })
      .eq('id', memberId)
      .eq('role', 'member')
      .select('id')

    updateError = result.error
    updatedRows = result.data
  } catch (error) {
    console.error(
      'Update member name request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/admin/users?error=rename_failed')
  }

  if (updateError) {
    console.error(
      'Update member name failed:',
      updateError.code ?? 'unknown',
      updateError.message ?? ''
    )
    redirect('/admin/users?error=rename_failed')
  }

  if (!updatedRows || updatedRows.length === 0) {
    redirect('/admin/users?error=member_not_found')
  }

  revalidatePath('/admin/users')

  redirect('/admin/users?success=renamed')
}

export async function resetMemberPasswordAction(formData: FormData) {
  await requireAdmin()

  const memberId = String(formData.get('memberId') || '').trim()
  const newPassword = String(formData.get('newPassword') || '')

  if (!memberId || !newPassword) {
    redirect('/admin/users?error=reset_missing')
  }

  if (!isPasswordLengthValid(newPassword)) {
    if (newPassword.length < PASSWORD_MIN_LENGTH) {
      redirect('/admin/users?error=weak_password')
    }

    redirect('/admin/users?error=password_too_long')
  }

  // Hash mật khẩu bằng Argon2id. Không ghi mật khẩu hoặc hash ra log.
  let passwordHash: string

  try {
    passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
    })
  } catch (error) {
    console.error(
      'Reset member password hash failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/admin/users?error=reset_failed')
  }

  let updateError: { code?: string; message?: string } | null = null
  let updatedRows: { id: string }[] | null = null

  try {
    const result = await supabaseAdmin
      .from('app_users')
      .update({
        password_hash: passwordHash,
        updated_at: new Date().toISOString(),
      })
      .eq('id', memberId)
      .eq('role', 'member')
      .select('id')

    updateError = result.error
    updatedRows = result.data
  } catch (error) {
    console.error(
      'Reset member password request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/admin/users?error=reset_failed')
  }

  if (updateError) {
    console.error(
      'Reset member password failed:',
      updateError.code ?? 'unknown',
      updateError.message ?? ''
    )
    redirect('/admin/users?error=reset_failed')
  }

  if (!updatedRows || updatedRows.length === 0) {
    redirect('/admin/users?error=member_not_found')
  }

  // Thu hồi toàn bộ session của Member vừa đổi mật khẩu.
  // Không xóa session Admin vì chỉ lọc theo memberId.
  try {
    await deleteAllSessionsForUser(memberId)
  } catch (error) {
    console.error(
      'Reset member password session revoke failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    revalidatePath('/admin/users')
    redirect('/admin/users?error=session_revoke_failed')
  }

  revalidatePath('/admin/users')

  redirect('/admin/users?success=password_reset')
}

export async function toggleMemberStatusAction(formData: FormData) {
  await requireAdmin()

  const memberId = String(formData.get('memberId') || '').trim()

  if (!memberId) {
    redirect('/admin/users?error=status_missing')
  }

  let currentMember: { id: string; is_active: boolean } | null = null
  let lookupError: { code?: string; message?: string } | null = null

  try {
    const result = await supabaseAdmin
      .from('app_users')
      .select('id, is_active')
      .eq('id', memberId)
      .eq('role', 'member')
      .maybeSingle()

    lookupError = result.error
    currentMember = result.data
  } catch (error) {
    console.error(
      'Toggle member status lookup request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/admin/users?error=status_failed')
  }

  if (lookupError) {
    console.error(
      'Toggle member status lookup failed:',
      lookupError.code ?? 'unknown',
      lookupError.message ?? ''
    )
    redirect('/admin/users?error=status_failed')
  }

  if (!currentMember) {
    redirect('/admin/users?error=member_not_found')
  }

  const nextIsActive = !currentMember.is_active
  const locking = currentMember.is_active

  let updateError: { code?: string; message?: string } | null = null
  let updatedRows: { id: string }[] | null = null

  try {
    const result = await supabaseAdmin
      .from('app_users')
      .update({
        is_active: nextIsActive,
        updated_at: new Date().toISOString(),
      })
      .eq('id', memberId)
      .eq('role', 'member')
      .select('id')

    updateError = result.error
    updatedRows = result.data
  } catch (error) {
    console.error(
      'Toggle member status request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/admin/users?error=status_failed')
  }

  if (updateError) {
    console.error(
      'Toggle member status failed:',
      updateError.code ?? 'unknown',
      updateError.message ?? ''
    )
    redirect('/admin/users?error=status_failed')
  }

  if (!updatedRows || updatedRows.length === 0) {
    redirect('/admin/users?error=member_not_found')
  }

  // Khi khóa tài khoản, thu hồi toàn bộ session của Member đó.
  // Không tạo session mới khi mở khóa.
  if (locking) {
    try {
      await deleteAllSessionsForUser(memberId)
    } catch (error) {
      console.error(
        'Toggle member status session revoke failed:',
        error instanceof Error ? error.name : 'unknown'
      )
      revalidatePath('/admin/users')
      redirect('/admin/users?error=status_session_revoke_failed')
    }
  }

  revalidatePath('/admin/users')

  redirect(
    locking
      ? '/admin/users?success=locked'
      : '/admin/users?success=unlocked'
  )
}
