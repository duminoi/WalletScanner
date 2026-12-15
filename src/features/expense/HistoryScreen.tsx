import { useState } from 'react'
import type { Navigate } from '../../app/routes'
import { EmptyState } from '../../components/EmptyState'
import { MonthSwitcher } from '../../components/MonthSwitcher'
import { PageHeader } from '../../components/PageHeader'
import { getTransactionType, type Expense, type TransactionType } from '../../lib/db/types'
import { startOfMonth } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { incomeOnly, spentOnly, sumAmount } from '../../lib/reports/monthReport'
import { ExpenseDayGroups } from './ExpenseDayGroups'
import { useCategoryMap, useMonthExpenses } from './useExpenseData'

type HistoryFilter = 'all' | TransactionType

const FILTER_OPTIONS: { value: HistoryFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'expense', label: 'Chi tiêu' },
  { value: 'income', label: 'Thu nhập' },
]

/** Toàn bộ giao dịch Thu & Chi theo tháng (bỏ qua khoản đã huỷ từ bản cũ). */
export function HistoryScreen({ navigate }: { navigate: Navigate }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [filter, setFilter] = useState<HistoryFilter>('all')
  const expenses = useMonthExpenses(month)
  const categoryById = useCategoryMap()

  const allItems = expenses ?? []
  const filteredItems =
    filter === 'all' ? allItems : allItems.filter((item) => getTransactionType(item) === filter)
  const totalIncome = sumAmount(incomeOnly(allItems))
  const totalSpent = sumAmount(spentOnly(allItems))

  const openExpense = (expense: Expense) =>
    expense.status === 'pending'
      ? navigate({ name: 'transfer', expenseId: expense.id })
      : navigate({ name: 'expense-detail', expenseId: expense.id, returnTo: 'history' })

  return (
    <div className="min-h-full pb-32">
      <PageHeader title="Lịch sử" />

      <main className="space-y-5 px-4 pt-2">
        <div className="space-y-2.5">
          <MonthSwitcher month={month} onChange={setMonth} />
          <p className="text-center text-[13px] text-slate-500 tabular-nums">
            Thu <span className="font-semibold text-brand-700">+{formatVnd(totalIncome)}</span> · Chi{' '}
            <span className="font-semibold text-slate-700">−{formatVnd(totalSpent)}</span>
          </p>
          <div role="tablist" aria-label="Lọc loại giao dịch" className="grid grid-cols-3 gap-1.5">
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.value)}
                  className={`h-9 rounded-full text-[13px] ${
                    active
                      ? 'border border-brand-700 bg-brand-700 font-semibold text-white'
                      : 'border border-slate-200 bg-white font-medium text-slate-600'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        {expenses && filteredItems.length === 0 ? (
          <EmptyState
            title={
              filter === 'income'
                ? 'Không có khoản thu nào trong tháng này.'
                : filter === 'expense'
                  ? 'Không có khoản chi nào trong tháng này.'
                  : 'Không có giao dịch nào trong tháng này.'
            }
          />
        ) : (
          <ExpenseDayGroups expenses={filteredItems} categoryById={categoryById} onOpen={openExpense} />
        )}
      </main>
    </div>
  )
}
