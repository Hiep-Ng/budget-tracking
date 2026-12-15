'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { parsePositiveIntegerAmount } from '@/lib/budget'
import {
  getCurrentMonthDateRange,
  parseOptionalNote,
  parseTransactionCategory,
  parseTransactionDate,
  parseTransactionId,
  type TransactionCategory,
} from '@/lib/transactions'

export type ExpenseTransaction = {
  id: string
  amount: number
  category: TransactionCategory | string
  note: string | null
  transaction_date: string
  created_at: string
  updated_at: string
}

export type GetTransactionsResult =
  | {
      ok: true
      transactions: ExpenseTransaction[]
      monthStart: string
    }
  | {
      ok: false
      error: string
      monthStart: string
      transactions: ExpenseTransaction[]
    }

function dashboardRedirect(
  kind: 'success' | 'error',
  code: string
): never {
  redirect(`/dashboard?${kind}=${code}`)
}

export async function getTransactions(): Promise<GetTransactionsResult> {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const { start: monthStart, endExclusive } = getCurrentMonthDateRange()

  try {
    const { data, error } = await supabaseAdmin
      .from('transactions')
      .select(
        'id, amount, category, note, transaction_date, created_at, updated_at'
      )
      .eq('user_id', user.id)
      .gte('transaction_date', monthStart)
      .lt('transaction_date', endExclusive)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      console.error(
        'Get transactions failed:',
        error.code ?? 'unknown',
        error.message ?? ''
      )
      return {
        ok: false,
        error: 'Không thể tải danh sách khoản chi. Vui lòng thử lại.',
        monthStart,
        transactions: [],
      }
    }

    return {
      ok: true,
      monthStart,
      transactions: (data ?? []).map((row) => ({
        id: String(row.id),
        amount: Number(row.amount),
        category: String(row.category),
        note: row.note == null ? null : String(row.note),
        transaction_date: String(row.transaction_date),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      })),
    }
  } catch (error) {
    console.error(
      'Get transactions request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    return {
      ok: false,
      error: 'Không thể tải danh sách khoản chi. Vui lòng thử lại.',
      monthStart,
      transactions: [],
    }
  }
}

export async function createTransactionAction(formData: FormData) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const amount = parsePositiveIntegerAmount(formData.get('amount'))
  const category = parseTransactionCategory(formData.get('category'))
  const transactionDate = parseTransactionDate(
    formData.get('transaction_date')
  )
  const note = parseOptionalNote(formData.get('note'))

  if (amount === null) {
    dashboardRedirect('error', 'tx_invalid_amount')
  }

  if (category === null) {
    dashboardRedirect('error', 'tx_invalid_category')
  }

  if (transactionDate === null) {
    dashboardRedirect('error', 'tx_invalid_date')
  }

  const now = new Date().toISOString()
  let insertError: { code?: string; message?: string } | null = null

  try {
    const result = await supabaseAdmin.from('transactions').insert({
      user_id: user.id,
      amount,
      category,
      note,
      transaction_date: transactionDate,
      created_at: now,
      updated_at: now,
    })

    insertError = result.error
  } catch (error) {
    console.error(
      'Create transaction request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    dashboardRedirect('error', 'tx_create_failed')
  }

  if (insertError) {
    console.error(
      'Create transaction failed:',
      insertError.code ?? 'unknown',
      insertError.message ?? ''
    )
    dashboardRedirect('error', 'tx_create_failed')
  }

  revalidatePath('/dashboard')
  dashboardRedirect('success', 'tx_created')
}

export async function updateTransactionAction(formData: FormData) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const transactionId = parseTransactionId(formData.get('transactionId'))
  const amount = parsePositiveIntegerAmount(formData.get('amount'))
  const category = parseTransactionCategory(formData.get('category'))
  const transactionDate = parseTransactionDate(
    formData.get('transaction_date')
  )
  const note = parseOptionalNote(formData.get('note'))

  if (transactionId === null) {
    dashboardRedirect('error', 'tx_not_found')
  }

  if (amount === null) {
    dashboardRedirect('error', 'tx_invalid_amount')
  }

  if (category === null) {
    dashboardRedirect('error', 'tx_invalid_category')
  }

  if (transactionDate === null) {
    dashboardRedirect('error', 'tx_invalid_date')
  }

  let updateError: { code?: string; message?: string } | null = null
  let updatedRows: { id: string }[] | null = null

  try {
    const result = await supabaseAdmin
      .from('transactions')
      .update({
        amount,
        category,
        note,
        transaction_date: transactionDate,
        updated_at: new Date().toISOString(),
      })
      .eq('id', transactionId)
      .eq('user_id', user.id)
      .select('id')

    updateError = result.error
    updatedRows = result.data
  } catch (error) {
    console.error(
      'Update transaction request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    dashboardRedirect('error', 'tx_update_failed')
  }

  if (updateError) {
    console.error(
      'Update transaction failed:',
      updateError.code ?? 'unknown',
      updateError.message ?? ''
    )
    dashboardRedirect('error', 'tx_update_failed')
  }

  if (!updatedRows || updatedRows.length === 0) {
    dashboardRedirect('error', 'tx_not_found')
  }

  revalidatePath('/dashboard')
  dashboardRedirect('success', 'tx_updated')
}

export async function deleteTransactionAction(formData: FormData) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const transactionId = parseTransactionId(formData.get('transactionId'))

  if (transactionId === null) {
    dashboardRedirect('error', 'tx_not_found')
  }

  let deleteError: { code?: string; message?: string } | null = null
  let deletedRows: { id: string }[] | null = null

  try {
    const result = await supabaseAdmin
      .from('transactions')
      .delete()
      .eq('id', transactionId)
      .eq('user_id', user.id)
      .select('id')

    deleteError = result.error
    deletedRows = result.data
  } catch (error) {
    console.error(
      'Delete transaction request failed:',
      error instanceof Error ? error.name : 'unknown'
    )
    dashboardRedirect('error', 'tx_delete_failed')
  }

  if (deleteError) {
    console.error(
      'Delete transaction failed:',
      deleteError.code ?? 'unknown',
      deleteError.message ?? ''
    )
    dashboardRedirect('error', 'tx_delete_failed')
  }

  if (!deletedRows || deletedRows.length === 0) {
    dashboardRedirect('error', 'tx_not_found')
  }

  revalidatePath('/dashboard')
  dashboardRedirect('success', 'tx_deleted')
}
