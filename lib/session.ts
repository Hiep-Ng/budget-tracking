
import 'server-only'

import { cookies } from 'next/headers'
import { createHash, randomBytes } from 'crypto'
import { supabaseAdmin } from './supabase-admin'
import type { AuthUser } from './auth'
import { redirect } from 'next/navigation'

const SESSION_COOKIE_NAME = 'family_expense_session'
const SESSION_DURATION_DAYS = 7

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

// Create a new session after successful login
export async function createSession(user: AuthUser) {
  const token = randomBytes(32).toString('hex')
  const tokenHash = hashToken(token)

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000
  )

  const { error } = await supabaseAdmin
    .from('user_sessions')
    .insert({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt.toISOString(),
    })

  if (error) {
    throw new Error(`Could not create session: ${error.message}`)
  }

  const cookieStore = await cookies()

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })
}

// Get current logged-in user
export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!token) return null

  const tokenHash = hashToken(token)

  const { data: session, error } = await supabaseAdmin
    .from('user_sessions')
    .select(`
      id,
      expires_at,
      app_users (
        id,
        user_code,
        name,
        role,
        is_active
      )
    `)
    .eq('token_hash', tokenHash)
    .maybeSingle()

  if (error || !session) return null

  if (new Date(session.expires_at) <= new Date()) {
    await deleteSession(token)
    return null
  }

  const user = session.app_users as unknown as {
    id: string
    user_code: string
    name: string
    role: 'admin' | 'member'
    is_active: boolean
  } | null

  if (!user || !user.is_active) return null

  return {
    id: user.id,
    userCode: user.user_code,
    name: user.name,
    role: user.role,
  }
}

// Delete current session
export async function deleteSession(token?: string) {
  const cookieStore = await cookies()
  const sessionToken =
    token ?? cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (sessionToken) {
    await supabaseAdmin
      .from('user_sessions')
      .delete()
      .eq('token_hash', hashToken(sessionToken))
  }

  cookieStore.delete(SESSION_COOKIE_NAME)
}

// Delete all sessions for a specific user (e.g. after password reset)
export async function deleteAllSessionsForUser(userId: string) {
  const { error } = await supabaseAdmin
    .from('user_sessions')
    .delete()
    .eq('user_id', userId)

  if (error) {
    throw new Error(`Could not delete sessions for user: ${error.code ?? 'unknown'}`)
  }
}

export async function requireAdmin() {
    const user = await getCurrentUser()
  
    if (!user) {
      redirect('/login')
    }
  
    if (user.role !== 'admin') {
      redirect('/dashboard')
    }
  
    return user
  }