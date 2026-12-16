'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { parsePositiveIntegerAmount } from '@/lib/budget'
import {
  getCurrentMonthDateRange,
  getMonthDateRange,
  monthStartFromTransactionDate,
  parseCategoryFilter,
  parseMonthStart,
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

function buildExpensesPath(options: {
  kind: 'success' | 'error'
  code: string
  month?: string | null
  category?: string | null
}): string {
  const params = new URLSearchParams()
  params.set(options.kind, options.code)

  const month = parseMonthStart(options.month)
  if (month) {
    params.set('month', month)
  }

  const category = parseCategoryFilter(options.category)
  if (category !== 'all') {
    params.set('category', category)
  }

  return `/expenses?${params.toString()}`
}

function expensesRedirect(options: {
  kind: 'success' | 'error'
  code: string
  month?: string | null
  category?: string | null
}): never {
  redirect(buildExpensesPath(options))
}

function readReturnContext(formData: FormData): {
  month: string | null
  category: string | null
} {
  return {
    month: parseMonthStart(String(formData.get('returnMonth') ?? '')),
    category: parseCategoryFilter(String(formData.get('returnCategory') ?? '')),
  }
}

export async function getTransactions(
  monthStartInput?: string | null
): Promise<GetTransactionsResult> {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const monthStart =
    parseMonthStart(monthStartInput) ?? getCurrentMonthDateRange().start
  const { start, endExclusive } = getMonthDateRange(monthStart)

  try {
    const { data, error } = await supabaseAdmin
      .from('transactions')
      .select(
        'id, amount, category, note, transaction_date, created_at, updated_at'
      )
      .eq('user_id', user.id)
      .gte('transaction_date', start)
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
  const parsedNote = parseOptionalNote(formData.get('note'))
  const returnContext = readReturnContext(formData)

  if (amount === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_amount',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (category === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_category',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (transactionDate === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_date',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (!parsedNote.ok) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_note',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  const note = parsedNote.note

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
    expensesRedirect({
      kind: 'error',
      code: 'tx_create_failed',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (insertError) {
    console.error(
      'Create transaction failed:',
      insertError.code ?? 'unknown',
      insertError.message ?? ''
    )
    expensesRedirect({
      kind: 'error',
      code: 'tx_create_failed',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  const targetMonth = monthStartFromTransactionDate(transactionDate)

  revalidatePath('/dashboard')
  revalidatePath('/expenses')
  expensesRedirect({
    kind: 'success',
    code: 'tx_created',
    month: targetMonth,
    category: returnContext.category,
  })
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
  const parsedNote = parseOptionalNote(formData.get('note'))
  const returnContext = readReturnContext(formData)

  if (transactionId === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_not_found',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (amount === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_amount',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (category === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_category',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (transactionDate === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_date',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (!parsedNote.ok) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_invalid_note',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  const note = parsedNote.note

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
    expensesRedirect({
      kind: 'error',
      code: 'tx_update_failed',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (updateError) {
    console.error(
      'Update transaction failed:',
      updateError.code ?? 'unknown',
      updateError.message ?? ''
    )
    expensesRedirect({
      kind: 'error',
      code: 'tx_update_failed',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (!updatedRows || updatedRows.length === 0) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_not_found',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  revalidatePath('/dashboard')
  revalidatePath('/expenses')
  expensesRedirect({
    kind: 'success',
    code: 'tx_updated',
    month: monthStartFromTransactionDate(transactionDate),
    category: returnContext.category,
  })
}

export async function deleteTransactionAction(formData: FormData) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const transactionId = parseTransactionId(formData.get('transactionId'))
  const returnContext = readReturnContext(formData)

  if (transactionId === null) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_not_found',
      month: returnContext.month,
      category: returnContext.category,
    })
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
    expensesRedirect({
      kind: 'error',
      code: 'tx_delete_failed',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (deleteError) {
    console.error(
      'Delete transaction failed:',
      deleteError.code ?? 'unknown',
      deleteError.message ?? ''
    )
    expensesRedirect({
      kind: 'error',
      code: 'tx_delete_failed',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  if (!deletedRows || deletedRows.length === 0) {
    expensesRedirect({
      kind: 'error',
      code: 'tx_not_found',
      month: returnContext.month,
      category: returnContext.category,
    })
  }

  revalidatePath('/dashboard')
  revalidatePath('/expenses')
  expensesRedirect({
    kind: 'success',
    code: 'tx_deleted',
    month: returnContext.month,
    category: returnContext.category,
  })
}
