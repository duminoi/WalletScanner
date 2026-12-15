import { card } from '../../components/buttonStyles'
import type { Category, Expense } from '../../lib/db/types'
import { dayKey, formatDayHeading } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { spentOnly, sumAmount } from '../../lib/reports/monthReport'
import { ExpenseRow } from './ExpenseRow'

interface ExpenseDayGroupsProps {
  /** Đã sắp mới nhất trước. */
  expenses: Expense[]
  categoryById: Map<string, Category>
  onOpen: (expense: Expense) => void
}

/** Danh sách chi tiêu chia nhóm theo ngày, mỗi nhóm có tổng đã chi của ngày đó. */
export function ExpenseDayGroups({ expenses, categoryById, onOpen }: ExpenseDayGroupsProps) {
  const groups = new Map<string, Expense[]>()
  for (const expense of expenses) {
    const key = dayKey(expense.createdAt)
    groups.set(key, [...(groups.get(key) ?? []), expense])
  }

  return (
    <>
      {[...groups.entries()].map(([key, dayExpenses]) => {
        const daySpent = sumAmount(spentOnly(dayExpenses))
        return (
          <section key={key}>
            <h2 className="mb-2 flex justify-between px-1 text-[13px] font-semibold text-slate-500">
              <span>{formatDayHeading(dayExpenses[0].createdAt)}</span>
              {daySpent > 0 && <span className="tabular-nums">−{formatVnd(daySpent)}</span>}
            </h2>
            <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>
              {dayExpenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  category={categoryById.get(expense.categoryId)}
                  onClick={() => onOpen(expense)}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
