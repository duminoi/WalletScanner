import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import type { ExpenseDraft, Navigate } from '../../app/routes'
import { primaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { ScreenHeader } from '../../components/ScreenHeader'
import { db } from '../../lib/db/db'
import { FALLBACK_CATEGORY_ID } from '../../lib/db/defaultCategories'
import { addExpense } from '../../lib/db/expenseRepository'
import { formatAmountInput, parseAmountInput } from '../../lib/format/money'
import { normalizeTransferContent } from '../../lib/vietqr/transferContent'
import { categoryTint } from './categoryTint'
import { PayeeCard } from './PayeeCard'

// Cỡ chữ 16px: Safari trên iPhone tự phóng to trang khi chạm vào ô nhập có chữ nhỏ hơn.
const textField =
  'w-full rounded-control border border-slate-200 bg-white px-4 py-3 text-base outline-none placeholder:text-slate-400 focus:border-brand-600'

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

      <div className="flex-1 space-y-5 px-4 pt-1 pb-4">
        {draft.payee && <PayeeCard payee={draft.payee} />}

        <label className="block space-y-2">
          <Overline>Số tiền</Overline>
          <span className="flex h-19 items-center gap-2 rounded-control border border-slate-200 bg-white px-5 focus-within:border-2 focus-within:border-brand-600 focus-within:px-[19px]">
            <input
              inputMode="numeric"
              autoFocus={!draft.amount}
              value={amountText}
              onChange={(event) => setAmountText(formatAmountInput(parseAmountInput(event.target.value)))}
              placeholder="0"
              className="min-w-0 flex-1 bg-transparent text-[34px] font-bold tabular-nums outline-none placeholder:text-slate-300"
            />
            <span className="text-[22px] font-semibold text-slate-400">₫</span>
          </span>
          {amountChangedFromQr && (
            <span className="block text-[13px] text-amber-700">Số tiền khác với số tiền trong mã QR.</span>
          )}
        </label>

        <fieldset className="space-y-2">
          <legend className="contents">
            <Overline>Danh mục</Overline>
          </legend>
          <div className="grid grid-cols-4 gap-2">
            {categories?.map((category) => {
              const isSelected = category.id === categoryId
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setCategoryId(category.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center gap-1.5 rounded-[14px] px-1 py-2.5 text-xs ${
                    isSelected
                      ? 'border-[1.5px] border-brand-600 bg-brand-50 font-semibold text-brand-800'
                      : 'border border-slate-200 bg-white font-medium text-slate-700'
                  }`}
                >
                  <span
                    className="flex size-10 items-center justify-center rounded-full text-xl"
                    style={{ backgroundColor: categoryTint(category) }}
                  >
                    {category.icon}
                  </span>
                  {category.name}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="block space-y-2">
          <Overline>Ghi chú</Overline>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={isBankTransfer ? 'Ví dụ: cơm trưa' : 'Ví dụ: gửi xe, cà phê'}
            className={textField}
          />
        </label>

        {isBankTransfer && (
          <label className="block space-y-2">
            <Overline>Nội dung chuyển khoản</Overline>
            <input
              value={transferContent}
              onChange={(event) => setTransferContent(event.target.value)}
              placeholder="Để trống sẽ dùng ghi chú"
              className={textField}
            />
            <span className="block text-[13px] text-slate-500">
              Tự chuyển thành chữ không dấu, tối đa 50 ký tự.
            </span>
          </label>
        )}
      </div>

      <div className="safe-bottom sticky bottom-0 bg-paper/95 px-4 pt-2 pb-4 backdrop-blur">
        <button type="submit" className={primaryButton} disabled={!amount || isSaving}>
          <Icon name={isBankTransfer ? 'arrow-left-right' : 'check'} />
          {isBankTransfer ? 'Lưu & chuyển khoản' : 'Lưu chi tiêu'}
        </button>
      </div>
    </form>
  )
}
