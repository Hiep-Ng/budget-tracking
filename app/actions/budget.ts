'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase-admin'
import {
  getCurrentMonthStart,
  parsePositiveIntegerAmount,
} from '@/lib/budget'

export type CurrentBudget = {
  amount: number
  month: string
}

export async function getCurrentMonthBudget(): Promise<
  | { ok: true; budget: CurrentBudget | null; monthStart: string }
  | { ok: false; error: string; monthStart: string }
> {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const monthStart = getCurrentMonthStart()

  try {
    const { data, error } = await supabaseAdmin
      .from('budgets')
      .select('amount, month')
      .eq('user_id', user.id)
      .eq('month', monthStart)
      .maybeSingle()

    if (error) {
      console.error(
        'Get current budget failed:',
        error.code ?? 'unknown',
        error.message ?? ''
      )
      return {
        ok: false,
        error: 'Không thể tải ngân sách tháng hiện tại. Vui lòng thử lại.',
        monthStart,
      }
    }

    if (!data) {
      return { ok: true, budget: null, monthStart }
    }

    return {
      ok: true,
      budget: {
        amount: Number(data.amount),
        month: String(data.month),
      },
      monthStart,
    }
  } catch (error) {
    console.error(
      'Get current budget request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    return {
      ok: false,
      error: 'Không thể tải ngân sách tháng hiện tại. Vui lòng thử lại.',
      monthStart,
    }
  }
}

export async function saveBudgetAction(formData: FormData) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const amount = parsePositiveIntegerAmount(formData.get('amount'))

  if (amount === null) {
    redirect('/dashboard?error=invalid_amount')
  }

  const monthStart = getCurrentMonthStart()
  const now = new Date().toISOString()

  try {
    const { error } = await supabaseAdmin.from('budgets').upsert(
      {
        user_id: user.id,
        month: monthStart,
        amount,
        updated_at: now,
      },
      { onConflict: 'user_id,month' }
    )

    if (error) {
      console.error(
        'Save budget failed:',
        error.code ?? 'unknown',
        error.message ?? ''
      )
      redirect('/dashboard?error=save_failed')
    }
  } catch (error) {
    console.error(
      'Save budget request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    redirect('/dashboard?error=save_failed')
  }

  revalidatePath('/dashboard')
  redirect('/dashboard?success=saved')
}
