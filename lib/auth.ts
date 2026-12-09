
import 'server-only'

import argon2 from 'argon2'
import { supabaseAdmin } from './supabase-admin'

export type AuthUser = {
  id: string
  userCode: string
  name: string
  role: 'admin' | 'member'
}

export async function authenticateUser(
  userCode: string,
  password: string
): Promise<AuthUser | null> {
  const normalizedUserCode = userCode.trim().toUpperCase()

  if (!normalizedUserCode || !password) {
    return null
  }

  const { data: user, error } = await supabaseAdmin
    .from('app_users')
    .select('id, user_code, name, password_hash, role, is_active')
    .eq('user_code', normalizedUserCode)
    .maybeSingle()

  if (error) {
    throw new Error(`Database authentication error: ${error.message}`)
  }

  // Account does not exist or is inactive
  if (!user || !user.is_active) {
    return null
  }

  // Verify password using Argon2id
  const isPasswordValid = await argon2.verify(
    user.password_hash,
    password
  )

  if (!isPasswordValid) {
    return null
  }

  return {
    id: user.id,
    userCode: user.user_code,
    name: user.name,
    role: user.role as 'admin' | 'member',
  }
}
