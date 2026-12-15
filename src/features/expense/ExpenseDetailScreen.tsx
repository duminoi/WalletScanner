import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ReactNode } from 'react'
import type { Navigate, TabRouteName } from '../../app/routes'
import { BankLogo } from '../../components/BankLogo'
import { card, dangerTextButton, primaryButton, secondaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { ScreenHeader } from '../../components/ScreenHeader'
import { bankAppMonogram } from '../../lib/banks/bankDirectory'
import { resolvePaymentSource } from '../../lib/banks/paymentSource'
import { deleteExpense, getExpense } from '../../lib/db/expenseRepository'
import { getTransactionType } from '../../lib/db/types'
import { formatFullDateTime } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { categoryTint } from './categoryTint'
import { PayeeCard } from './PayeeCard'
import { useCategoryMap } from './useExpenseData'

interface ExpenseDetailScreenProps {
  expenseId: string
  returnTo: TabRouteName
  navigate: Navigate
}

export function ExpenseDetailScreen({ expenseId, returnTo, navigate }: ExpenseDetailScreenProps) {
  const expense = useLiveQuery(() => getExpense(expenseId), [expenseId])
  const categoryById = useCategoryMap()
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  if (!expense) {
    return <ScreenHeader title="Chi tiết giao dịch" onBack={() => navigate({ name: returnTo })} />
  }

  const isIncome = getTransactionType(expense) === 'income'
  const category = categoryById.get(expense.categoryId)
  const source = resolvePaymentSource(expense)
  const subtitle = expense.note ?? expense.payee?.accountName ?? category?.name

  async function handleDelete() {
    await deleteExpense(expenseId)
    navigate({ name: returnTo })
  }

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader
        title={isIncome ? 'Chi tiết khoản thu' : 'Chi tiết chi tiêu'}
        onBack={() => navigate({ name: returnTo })}
      />

      <div className="flex-1 space-y-5 px-4 pt-1 pb-4">
        <div className="space-y-1.5 pt-2 text-center">
          {isIncome ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-brand-700 uppercase">
              <Icon name="arrow-down-left" className="size-3.5" />
              Khoản thu
            </span>
          ) : (
            <Overline>Đã chi</Overline>
          )}
          <div
            className={`text-[40px] leading-tight font-bold tabular-nums ${isIncome ? 'text-brand-700' : 'text-slate-900'}`}
          >
            {isIncome ? '+' : '−'}
            {formatVnd(expense.amount)}
          </div>
          {subtitle && <div className="text-[15px] font-medium text-slate-500">{subtitle}</div>}
        </div>

        <dl className={`divide-y divide-slate-100 overflow-hidden ${card}`}>
          <DetailRow label="Danh mục">
            <span className="inline-flex items-center gap-2">
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full text-sm"
                style={{ backgroundColor: categoryTint(category) }}
              >
                {category?.icon ?? (isIncome ? '💰' : '📦')}
              </span>
              <span>{category?.name ?? (isIncome ? 'Thu khác' : 'Khác')}</span>
            </span>
          </DetailRow>

          <DetailRow label={isIncome ? 'Nhận vào' : 'Nguồn tiền'}>
            <span className="inline-flex items-center gap-2">
              {source.kind === 'bank' ? (
                <BankLogo bankBin={source.bankApp.bankBin} monogram={bankAppMonogram(source.bankApp)} />
              ) : (
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Icon name={source.kind === 'cash' ? 'banknote' : 'landmark'} className="size-4" />
                </span>
              )}
              <span>{source.label}</span>
            </span>
          </DetailRow>

          <DetailRow label="Thời gian">{formatFullDateTime(expense.createdAt)}</DetailRow>

          {expense.note && <DetailRow label="Ghi chú">{expense.note}</DetailRow>}
          {expense.transferContent && <DetailRow label="Nội dung CK">{expense.transferContent}</DetailRow>}
        </dl>

        {expense.payee && (
          <section className="space-y-2">
            <Overline>Người nhận</Overline>
            <PayeeCard payee={expense.payee} />
          </section>
        )}
      </div>

      <div className="safe-bottom sticky bottom-0 space-y-2 border-t border-slate-200 bg-white px-4 pt-3 pb-4">
        {isConfirmingDelete ? (
          <DeleteConfirmation
            isIncome={isIncome}
            onKeep={() => setIsConfirmingDelete(false)}
            onDelete={handleDelete}
          />
        ) : (
          <>
            <button
              type="button"
              className={primaryButton}
              onClick={() => navigate({ name: 'expense-edit', expenseId: expense.id, returnTo })}
            >
              <Icon name="pencil-line" />
              Chỉnh sửa
            </button>
            <button
              type="button"
              className={dangerTextButton}
              onClick={() => setIsConfirmingDelete(true)}
            >
              <Icon name="trash-2" />
              Xoá giao dịch
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <dt className="shrink-0 text-[14px] text-slate-500">{label}</dt>
      <dd className="min-w-0 text-right text-[15px] font-medium text-slate-900">{children}</dd>
    </div>
  )
}

function DeleteConfirmation({
  isIncome,
  onKeep,
  onDelete,
}: {
  isIncome: boolean
  onKeep: () => void
  onDelete: () => void
}) {
  return (
    <>
      <p className="flex items-start gap-2 px-1 text-[15px] text-slate-700">
        <Icon name="triangle-alert" className="mt-0.5 size-4.5 shrink-0 text-red-600" />
        Xoá {isIncome ? 'khoản thu' : 'khoản chi'} này khỏi app? Không thể khôi phục.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={`${secondaryButton} px-2`} onClick={onKeep}>
          Không xoá
        </button>
        <button type="button" className={`${secondaryButton} border-red-200 px-2 text-red-600`} onClick={onDelete}>
          <Icon name="trash-2" />
          Xoá
        </button>
      </div>
    </>
  )
}
