import type { Category, Expense } from '../../lib/db/types'
import { formatTime } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'

interface ExpenseRowProps {
  expense: Expense
  category?: Category
  onClick: () => void
}

const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  cancelled: 'Đã huỷ',
  confirmed: undefined,
} as const

export function ExpenseRow({ expense, category, onClick }: ExpenseRowProps) {
  const statusLabel = STATUS_LABELS[expense.status]
  const isCancelled = expense.status === 'cancelled'

  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 p-3 text-left">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl"
          style={{ backgroundColor: `${category?.color ?? '#64748b'}22` }}
        >
          {category?.icon ?? '📦'}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">
            {expense.note ?? expense.payee?.accountName ?? category?.name ?? 'Chi tiêu'}
          </span>
          <span className="block text-xs text-slate-500">
            {formatTime(expense.createdAt)}
            {expense.payee ? ' · chuyển khoản' : ' · tiền mặt'}
            {statusLabel && ` · ${statusLabel}`}
          </span>
        </span>
        <span className={`font-semibold tabular-nums ${isCancelled ? 'text-slate-400 line-through' : ''}`}>
          −{formatVnd(expense.amount)}
        </span>
      </button>
    </li>
  )
}
