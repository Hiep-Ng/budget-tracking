'use client'

import { deleteTransactionAction } from '@/app/actions/transactions'

type DeleteTransactionFormProps = {
  transactionId: string
}

export function DeleteTransactionForm({
  transactionId,
}: DeleteTransactionFormProps) {
  return (
    <form
      action={deleteTransactionAction}
      onSubmit={(event) => {
        if (!window.confirm('Bạn có chắc muốn xóa khoản chi này?')) {
          event.preventDefault()
        }
      }}
    >
      <input type="hidden" name="transactionId" value={transactionId} />
      <button type="submit">Xóa</button>
    </form>
  )
}
