import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import type { ExpenseDraft, Navigate, TabRouteName } from '../../app/routes'
import { primaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { ScreenHeader } from '../../components/ScreenHeader'
import { useToday } from '../../components/useToday'
import { listCategories } from '../../lib/db/categoryRepository'
import { defaultCategoryIdFor, fallbackCategoryIdFor } from '../../lib/db/defaultCategories'
import { addExpense, getExpense, updateExpense } from '../../lib/db/expenseRepository'
import { getSettings } from '../../lib/db/settingsRepository'
import { getTransactionType, type Expense, type TransactionType } from '../../lib/db/types'
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../../lib/format/date'
import { formatAmountInput } from '../../lib/format/money'
import { normalizeTransferContent } from '../../lib/vietqr/transferContent'
import { CategoryEditorSheet } from '../categories/CategoryEditorSheet'
import { AmountKeypad } from './AmountKeypad'
import { categoryTint } from './categoryTint'
import { PayeeCard } from './PayeeCard'
import { PaymentSourcePicker } from './PaymentSourcePicker'

// Cỡ chữ 16px: Safari trên iPhone tự phóng to trang khi chạm vào ô nhập có chữ nhỏ hơn.
const textField =
  'w-full rounded-control border border-slate-200 bg-white px-4 py-3 text-base outline-none placeholder:text-slate-400 focus:border-brand-600'

interface ExpenseFormScreenProps {
  draft: ExpenseDraft
  navigate: Navigate
}

export function ExpenseFormScreen({ draft, navigate }: ExpenseFormScreenProps) {
  const openedAt = useToday()
  return <TransactionEditor draft={draft} initialTimestamp={openedAt} navigate={navigate} />
}

interface ExpenseEditScreenProps {
  expenseId: string
  returnTo: TabRouteName
  navigate: Navigate
}

/** Tải giao dịch từ DB rồi dựng form với `key={expense.id}` để state khởi tạo khớp dữ liệu hiện có. */
export function ExpenseEditScreen({ expenseId, returnTo, navigate }: ExpenseEditScreenProps) {
  const expense = useLiveQuery(() => getExpense(expenseId), [expenseId])
  if (!expense) {
    return (
      <ScreenHeader
        title="Sửa giao dịch"
        onBack={() => navigate({ name: 'expense-detail', expenseId, returnTo })}
      />
    )
  }
  return (
    <TransactionEditor
      key={expense.id}
      editingExpense={expense}
      initialTimestamp={expense.createdAt}
      returnTo={returnTo}
      navigate={navigate}
    />
  )
}

interface TransactionEditorProps {
  draft?: ExpenseDraft
  editingExpense?: Expense
  initialTimestamp: number
  returnTo?: TabRouteName
  navigate: Navigate
}

function TransactionEditor({
  draft,
  editingExpense,
  initialTimestamp,
  returnTo = 'home',
  navigate,
}: TransactionEditorProps) {
  const isEditing = editingExpense !== undefined
  const payee = editingExpense?.payee ?? draft?.payee
  const isQrTransfer = Boolean(payee)

  const [type, setType] = useState<TransactionType>(() =>
    editingExpense ? getTransactionType(editingExpense) : 'expense',
  )
  const categories = useLiveQuery(() => listCategories(type), [type])
  const settings = useLiveQuery(getSettings, [])

  const [amount, setAmount] = useState<number | undefined>(() => editingExpense?.amount ?? draft?.amount)
  // Khi sửa hoặc mã QR đã có số tiền thì đóng bàn phím sẵn để thấy hết các trường; bấm vào số tiền mới bật.
  const [isKeypadOpen, setIsKeypadOpen] = useState(() => !isEditing && draft?.amount === undefined)
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [categoryId, setCategoryId] = useState<string>(
    () => editingExpense?.categoryId ?? defaultCategoryIdFor(type),
  )
  const [sourceBankAppId, setSourceBankAppId] = useState<string | undefined>(
    () => editingExpense?.sourceBankAppId,
  )
  const [dateTimeValue, setDateTimeValue] = useState(() => toDateTimeLocalValue(initialTimestamp))
  const [note, setNote] = useState(() => editingExpense?.note ?? '')
  const [transferContent, setTransferContent] = useState(
    () => editingExpense?.transferContent ?? draft?.transferContent ?? '',
  )
  const [isSaving, setIsSaving] = useState(false)

  const isIncome = type === 'income'
  // Mã động của cửa hàng đã chốt số tiền; vẫn cho sửa nhưng nhắc người dùng.
  const amountChangedFromQr = !isEditing && draft?.amount !== undefined && amount !== draft.amount
  // Khoản chuyển khoản QR luôn là chi tiêu nên không hiện thanh chuyển Thu/Chi.
  const canSwitchType = !isQrTransfer
  // Hiện bộ chọn nguồn tiền khi nhập tay hoặc khi đang sửa bất kỳ giao dịch nào.
  const showSourcePicker = !isQrTransfer || isEditing
  // Hiện ô thời gian khi nhập tay (ghi bù ngày trước) hoặc khi đang sửa giao dịch.
  const showTimePicker = !isQrTransfer || isEditing

  function handleSwitchType(nextType: TransactionType) {
    if (nextType === type) return
    setType(nextType)
    setCategoryId(defaultCategoryIdFor(nextType))
  }

  // Đảm bảo categoryId luôn thuộc danh mục của loại đang chọn (tránh lệch khi vừa đổi tab).
  const activeCategoryId =
    categories && !categories.some((category) => category.id === categoryId)
      ? (categories[0]?.id ?? fallbackCategoryIdFor(type))
      : categoryId

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!amount) return
    setIsSaving(true)

    const resolvedTimestamp = showTimePicker
      ? fromDateTimeLocalValue(dateTimeValue, initialTimestamp)
      : initialTimestamp
    const normalizedNote = note.trim() || undefined
    const normalizedTransfer = isQrTransfer
      ? normalizeTransferContent(transferContent || note) || undefined
      : undefined

    if (editingExpense) {
      await updateExpense(editingExpense.id, {
        type,
        amount,
        categoryId: activeCategoryId,
        note: normalizedNote,
        transferContent: normalizedTransfer,
        createdAt: resolvedTimestamp,
        sourceBankAppId,
      })
      navigate({ name: 'expense-detail', expenseId: editingExpense.id, returnTo })
      return
    }

    const expense = await addExpense({
      type,
      amount,
      categoryId: activeCategoryId,
      note: normalizedNote,
      payee: draft?.payee,
      // Chuyển khoản QR mặc định ghi nguồn theo app mặc định; có thể đổi ở màn Chuyển khoản.
      sourceBankAppId: isQrTransfer ? settings?.bankAppId : sourceBankAppId,
      qrRaw: draft?.qrRaw,
      transferContent: normalizedTransfer,
      createdAt: resolvedTimestamp,
      // Chuyển khoản thì chờ xác nhận sau khi quay lại từ app ngân hàng; nhập tay coi như đã xong.
      status: isQrTransfer ? 'pending' : 'confirmed',
    })

    navigate(isQrTransfer ? { name: 'transfer', expenseId: expense.id } : { name: 'home' })
  }

  const headerTitle = isEditing
    ? isIncome
      ? 'Sửa khoản thu'
      : 'Sửa chi tiêu'
    : isQrTransfer
      ? 'Chi tiêu chuyển khoản'
      : isIncome
        ? 'Ghi khoản thu'
        : 'Ghi chi tiêu'

  const submitLabel = isEditing
    ? 'Lưu thay đổi'
    : isQrTransfer
      ? 'Lưu & chuyển khoản'
      : isIncome
        ? 'Lưu khoản thu'
        : 'Lưu chi tiêu'

  return (
    <form onSubmit={handleSubmit} className="flex min-h-full flex-col">
      <ScreenHeader
        title={headerTitle}
        onBack={() =>
          editingExpense
            ? navigate({ name: 'expense-detail', expenseId: editingExpense.id, returnTo })
            : navigate({ name: 'home' })
        }
      />

      <div className="flex-1 space-y-5 px-4 pt-1 pb-4">
        {canSwitchType && (
          <div
            role="tablist"
            aria-label="Loại giao dịch"
            className="flex gap-1 rounded-full bg-slate-100 p-1"
          >
            {(
              [
                { value: 'expense', label: 'Chi tiêu' },
                { value: 'income', label: 'Thu nhập' },
              ] as const
            ).map((option) => {
              const selected = type === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSwitchType(option.value)}
                  className={`h-9 flex-1 rounded-full text-[14px] ${
                    selected
                      ? `border border-slate-200 bg-white font-semibold ${option.value === 'income' ? 'text-brand-700' : 'text-slate-900'}`
                      : 'font-medium text-slate-600'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        )}

        {payee && <PayeeCard payee={payee} />}

        <div className="space-y-2">
          <Overline>Số tiền</Overline>
          {/* Nút thay cho ô nhập: số tiền nhập bằng bàn phím riêng của app nên không mở bàn phím iOS. */}
          <button
            type="button"
            onClick={() => setIsKeypadOpen(true)}
            aria-label={`Số tiền: ${amount ? formatAmountInput(amount) : 'chưa nhập'}. Bấm để sửa`}
            className={`flex h-19 w-full items-center gap-2 rounded-control bg-white text-left ${
              isKeypadOpen ? 'border-2 border-brand-600 px-[19px]' : 'border border-slate-200 px-5'
            }`}
          >
            <span
              className={`min-w-0 flex-1 truncate text-[34px] font-bold tabular-nums ${
                amount ? (isIncome ? 'text-brand-700' : 'text-slate-900') : 'text-slate-300'
              }`}
            >
              {amount ? formatAmountInput(amount) : '0'}
              {isKeypadOpen && (
                <span className="ml-0.5 inline-block h-8 w-0.5 animate-pulse bg-brand-600 align-middle" />
              )}
            </span>
            <span className="text-[22px] font-semibold text-slate-400">₫</span>
          </button>
          {amountChangedFromQr && (
            <span className="block text-[13px] text-amber-700">Số tiền khác với số tiền trong mã QR.</span>
          )}
        </div>

        {showSourcePicker && (
          <PaymentSourcePicker
            label={isIncome ? 'Nhận vào' : 'Nguồn tiền'}
            value={sourceBankAppId}
            onChange={setSourceBankAppId}
          />
        )}

        <fieldset className="space-y-2">
          <legend className="contents">
            <Overline>{isIncome ? 'Danh mục thu' : 'Danh mục'}</Overline>
          </legend>
          <div className="grid grid-cols-4 gap-2">
            {categories?.map((category) => {
              const isSelected = category.id === activeCategoryId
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
            <button
              type="button"
              onClick={() => setIsAddingCategory(true)}
              className="flex flex-col items-center gap-1.5 rounded-[14px] border border-dashed border-slate-300 px-1 py-2.5 text-xs font-medium text-slate-600"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-slate-100">
                <Icon name="plus" className="size-5" />
              </span>
              Thêm
            </button>
          </div>
        </fieldset>

        {showTimePicker && (
          <label className="block space-y-2">
            <Overline>Thời gian</Overline>
            <input
              type="datetime-local"
              value={dateTimeValue}
              onChange={(event) => setDateTimeValue(event.target.value)}
              onFocus={() => setIsKeypadOpen(false)}
              className={textField}
            />
          </label>
        )}

        <label className="block space-y-2">
          <Overline>Ghi chú</Overline>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            onFocus={() => setIsKeypadOpen(false)}
            placeholder={
              isIncome ? 'Ví dụ: lương tháng 12' : isQrTransfer ? 'Ví dụ: cơm trưa' : 'Ví dụ: gửi xe, cà phê'
            }
            className={textField}
          />
        </label>

        {isQrTransfer && (
          <label className="block space-y-2">
            <Overline>Nội dung chuyển khoản</Overline>
            <input
              value={transferContent}
              onChange={(event) => setTransferContent(event.target.value)}
              onFocus={() => setIsKeypadOpen(false)}
              placeholder="Để trống sẽ dùng ghi chú"
              className={textField}
            />
            <span className="block text-[13px] text-slate-500">
              Tự chuyển thành chữ không dấu, tối đa 50 ký tự.
            </span>
          </label>
        )}
      </div>

      <div className="safe-bottom sticky bottom-0 space-y-2 bg-paper/95 px-4 pt-2 pb-4 backdrop-blur">
        {isKeypadOpen && (
          <AmountKeypad amount={amount} onChange={setAmount} onClose={() => setIsKeypadOpen(false)} />
        )}
        <button type="submit" className={primaryButton} disabled={!amount || isSaving}>
          <Icon name={isQrTransfer && !isEditing ? 'arrow-left-right' : 'check'} />
          {submitLabel}
        </button>
      </div>

      <CategoryEditorSheet
        open={isAddingCategory}
        type={type}
        onClose={() => setIsAddingCategory(false)}
        onSaved={(category) => setCategoryId(category.id)}
      />
    </form>
  )
}
