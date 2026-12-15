import { resolvePaymentSource } from '../../lib/banks/paymentSource'
import { getTransactionType, type Category, type Expense } from '../../lib/db/types'
import { formatTime } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { categoryTint } from './categoryTint'

interface ExpenseRowProps {
  expense: Expense
  category?: Category
  /** Không truyền = dòng chỉ để xem, không bấm được. */
  onClick?: () => void
}

export function ExpenseRow({ expense, category, onClick }: ExpenseRowProps) {
  const isPending = expense.status === 'pending'
  const isIncome = getTransactionType(expense) === 'income'
  const source = resolvePaymentSource(expense)

  const content = (
    <>
      <span
        className="flex size-10.5 shrink-0 items-center justify-center rounded-full text-xl"
        style={{ backgroundColor: categoryTint(category) }}
      >
        {category?.icon ?? (isIncome ? '💰' : '📦')}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">
          {expense.note ?? expense.payee?.accountName ?? category?.name ?? (isIncome ? 'Khoản thu' : 'Chi tiêu')}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-slate-500">
          {formatTime(expense.createdAt)}
          {isPending ? (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-px text-xs font-medium text-amber-700">
              Chờ xác nhận
            </span>
          ) : (
            <span className="truncate"> · {source.shortLabel}</span>
          )}
        </span>
      </span>
      <span
        className={`shrink-0 text-[15px] font-semibold tabular-nums ${isIncome ? 'text-brand-700' : 'text-slate-900'}`}
      >
        {isIncome ? '+' : '−'}
        {formatVnd(expense.amount)}
      </span>
    </>
  )

  const layout = 'flex w-full items-center gap-3 px-4 py-3 text-left'
  return (
    <li>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className={`${layout} ${isPending ? 'active:bg-amber-100/60' : 'active:bg-slate-50'}`}
        >
          {content}
        </button>
      ) : (
        <div className={layout}>{content}</div>
      )}
    </li>
  )
}
