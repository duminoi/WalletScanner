import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import type { ExpenseDraft, Navigate } from '../../app/routes'
import { primaryButton } from '../../components/buttonStyles'
import { ScreenHeader } from '../../components/ScreenHeader'
import { db } from '../../lib/db/db'
import { FALLBACK_CATEGORY_ID } from '../../lib/db/defaultCategories'
import { addExpense } from '../../lib/db/expenseRepository'
import { formatAmountInput, parseAmountInput } from '../../lib/format/money'
import { normalizeTransferContent } from '../../lib/vietqr/transferContent'
import { PayeeCard } from './PayeeCard'

interface ExpenseFormScreenProps {
  draft: ExpenseDraft
  navigate: Navigate
}

export function ExpenseFormScreen({ draft, navigate }: ExpenseFormScreenProps) {
  const categories = useLiveQuery(() => db.categories.orderBy('order').toArray(), [])
  const [amountText, setAmountText] = useState(formatAmountInput(draft.amount))
  const [categoryId, setCategoryId] = useState(FALLBACK_CATEGORY_ID)
  const [note, setNote] = useState('')
  const [transferContent, setTransferContent] = useState(draft.transferContent ?? '')
  const [isSaving, setIsSaving] = useState(false)

  const amount = parseAmountInput(amountText)
  const isBankTransfer = Boolean(draft.payee)
  // Mã động của cửa hàng đã chốt số tiền; vẫn cho sửa nhưng nhắc người dùng.
  const amountChangedFromQr = draft.amount !== undefined && amount !== draft.amount

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!amount) return
    setIsSaving(true)

    const expense = await addExpense({
      amount,
      categoryId,
      note: note.trim() || undefined,
      payee: draft.payee,
      qrRaw: draft.qrRaw,
      transferContent: isBankTransfer
        ? normalizeTransferContent(transferContent || note) || undefined
        : undefined,
      // Chuyển khoản thì chờ xác nhận sau khi quay lại từ app ngân hàng; tiền mặt coi như đã chi.
      status: isBankTransfer ? 'pending' : 'confirmed',
    })

    navigate(isBankTransfer ? { name: 'transfer', expenseId: expense.id } : { name: 'home' })
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-full flex-col">
      <ScreenHeader
        title={isBankTransfer ? 'Chi tiêu chuyển khoản' : 'Chi tiêu tiền mặt'}
        onBack={() => navigate({ name: 'home' })}
      />

      <div className="flex-1 space-y-5 p-4">
        {draft.payee && <PayeeCard payee={draft.payee} />}

        <label className="block">
          <span className="text-sm font-medium text-slate-600">Số tiền (₫)</span>
          <input
            inputMode="numeric"
            autoFocus={!draft.amount}
            value={amountText}
            onChange={(event) => setAmountText(formatAmountInput(parseAmountInput(event.target.value)))}
            placeholder="0"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums outline-none focus:border-brand-600"
          />
          {amountChangedFromQr && (
            <span className="mt-1 block text-sm text-amber-700">
              Số tiền khác với số tiền trong mã QR.
            </span>
          )}
        </label>

        <fieldset>
          <legend className="text-sm font-medium text-slate-600">Danh mục</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {categories?.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategoryId(category.id)}
                aria-pressed={category.id === categoryId}
                className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-xs ${
                  category.id === categoryId
                    ? 'border-brand-600 bg-brand-50 font-semibold text-brand-800'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <span className="text-xl">{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="text-sm font-medium text-slate-600">Ghi chú</span>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ví dụ: cơm trưa"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-brand-600"
          />
        </label>

        {isBankTransfer && (
          <label className="block">
            <span className="text-sm font-medium text-slate-600">Nội dung chuyển khoản</span>
            <input
              value={transferContent}
              onChange={(event) => setTransferContent(event.target.value)}
              placeholder="Để trống sẽ dùng ghi chú"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-brand-600"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Sẽ được chuyển thành chữ không dấu, tối đa 50 ký tự.
            </span>
          </label>
        )}
      </div>

      <div className="safe-bottom sticky bottom-0 border-t border-slate-200 bg-white p-4">
        <button type="submit" className={primaryButton} disabled={!amount || isSaving}>
          {isBankTransfer ? 'Lưu & chuyển khoản' : 'Lưu chi tiêu'}
        </button>
      </div>
    </form>
  )
}
